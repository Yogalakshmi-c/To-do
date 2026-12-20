from datetime import date, timedelta

from fastapi.testclient import TestClient

URL = "/api/v1/tasks"


def make(client: TestClient, **kw):
    payload = {"title": "Task", **kw}
    r = client.post(URL, json=payload)
    assert r.status_code == 201, r.text
    return r.json()


def test_create_defaults(client):
    t = make(client, title="  Write docs  ")
    assert t["title"] == "Write docs"
    assert t["priority"] == "medium"
    assert t["status"] == "pending"
    assert t["description"] is None and t["due_date"] is None
    assert t["created_at"].endswith(("Z", "+00:00"))  # timezone-aware UTC
    assert t["updated_at"].endswith(("Z", "+00:00"))


def test_get_update_delete(client):
    t = make(client, title="A", priority="low")
    assert client.get(f"{URL}/{t['id']}").json()["title"] == "A"

    r = client.put(
        f"{URL}/{t['id']}",
        json={"title": "B", "description": "d", "priority": "high", "due_date": "2030-01-02"},
    )
    assert r.status_code == 200
    body = r.json()
    assert (body["title"], body["priority"], body["due_date"]) == ("B", "high", "2030-01-02")

    assert client.delete(f"{URL}/{t['id']}").status_code == 204
    assert client.get(f"{URL}/{t['id']}").status_code == 404


def test_complete_and_reopen(client):
    t = make(client)
    r = client.patch(f"{URL}/{t['id']}/complete")
    assert r.status_code == 200 and r.json()["status"] == "completed"
    r = client.patch(f"{URL}/{t['id']}/pending")
    assert r.status_code == 200 and r.json()["status"] == "pending"


def test_not_found(client):
    assert client.get(f"{URL}/999").status_code == 404
    assert client.put(f"{URL}/999", json={"title": "x"}).status_code == 404
    assert client.delete(f"{URL}/999").status_code == 404
    assert client.patch(f"{URL}/999/complete").status_code == 404
    assert client.patch(f"{URL}/999/pending").status_code == 404
    assert "not found" in client.get(f"{URL}/999").json()["detail"]


def test_invalid_inputs(client):
    assert client.post(URL, json={}).status_code == 422
    assert client.post(URL, json={"title": "   "}).status_code == 422
    assert client.post(URL, json={"title": "x" * 201}).status_code == 422
    assert client.post(URL, json={"title": "x", "priority": "urgent"}).status_code == 422
    assert client.post(URL, json={"title": "x", "due_date": "nope"}).status_code == 422
    assert client.get(f"{URL}/abc").status_code == 422
    assert client.get(URL, params={"limit": 0}).status_code == 422
    assert client.get(URL, params={"skip": -1}).status_code == 422
    assert client.get(URL, params={"status": "bogus"}).status_code == 422


def test_filters_and_search(client):
    a = make(client, title="Buy Milk", priority="low")
    make(client, title="Write report", priority="high")
    make(client, title="Call mom", priority="high")
    client.patch(f"{URL}/{a['id']}/complete")

    assert client.get(URL, params={"status": "completed"}).json()["total"] == 1
    assert client.get(URL, params={"status": "pending"}).json()["total"] == 2
    assert client.get(URL, params={"priority": "high"}).json()["total"] == 2
    assert client.get(URL, params={"search": "milk"}).json()["items"][0]["title"] == "Buy Milk"
    both = client.get(URL, params={"priority": "high", "search": "call"}).json()
    assert both["total"] == 1
    assert client.get(URL, params={"search": "100%"}).json()["total"] == 0
    assert client.get(URL, params={"search": "zzz"}).json()["items"] == []


def test_pagination_and_sorting(client):
    for i in range(5):
        make(client, title=f"T{i}")
    page = client.get(URL, params={"skip": 0, "limit": 2}).json()
    assert page["total"] == 5 and len(page["items"]) == 2
    assert [t["title"] for t in page["items"]] == ["T4", "T3"]  # newest first
    page2 = client.get(URL, params={"skip": 4, "limit": 2}).json()
    assert [t["title"] for t in page2["items"]] == ["T0"]
    asc = client.get(URL, params={"order": "asc"}).json()["items"]
    assert [t["title"] for t in asc][:2] == ["T0", "T1"]


def test_stats(client):
    yesterday = (date.today() - timedelta(days=1)).isoformat()
    a = make(client, due_date=yesterday)
    make(client, due_date=yesterday)
    make(client)
    client.patch(f"{URL}/{a['id']}/complete")  # completed tasks are never overdue
    s = client.get(f"{URL}/stats").json()
    assert s == {"total": 3, "completed": 1, "pending": 2, "overdue": 1}


def test_health_and_cors(client):
    assert client.get("/health").json() == {"status": "ok"}
    r = client.options(
        URL,
        headers={"Origin": "http://localhost:5173", "Access-Control-Request-Method": "POST"},
    )
    assert r.headers.get("access-control-allow-origin") == "http://localhost:5173"
