import { AxiosError, type AxiosResponse } from "axios";
import { getErrorMessage } from "./api";

function axiosError(status: number, data: unknown): AxiosError {
  const err = new AxiosError("fail");
  err.response = { status, data } as AxiosResponse;
  return err;
}

describe("getErrorMessage", () => {
  it("uses string detail from the backend", () => {
    expect(getErrorMessage(axiosError(404, { detail: "Task 9 not found" }))).toBe("Task 9 not found");
  });

  it("formats validation issues", () => {
    const msg = getErrorMessage(
      axiosError(422, { detail: [{ loc: ["body", "title"], msg: "String should have at least 1 character" }] }),
    );
    expect(msg).toContain("title");
  });

  it("reports an unreachable server", () => {
    expect(getErrorMessage(new AxiosError("Network Error"))).toMatch(/cannot reach the server/i);
  });
});
