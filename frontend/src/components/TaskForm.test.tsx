import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TaskForm } from "./TaskForm";

describe("TaskForm", () => {
  it("shows a validation error and does not submit when title is empty", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<TaskForm submitLabel="Create task" onSubmit={onSubmit} onCancel={() => {}} />);

    await userEvent.type(screen.getByLabelText(/title/i), "   ");
    await userEvent.click(screen.getByRole("button", { name: "Create task" }));

    expect(screen.getByText("Title is required")).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("submits trimmed, normalised values", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<TaskForm submitLabel="Create task" onSubmit={onSubmit} onCancel={() => {}} />);

    await userEvent.type(screen.getByLabelText(/title/i), "  Write tests ");
    await userEvent.selectOptions(screen.getByLabelText("Priority"), "high");
    await userEvent.click(screen.getByRole("button", { name: "Create task" }));

    expect(onSubmit).toHaveBeenCalledWith({
      title: "Write tests",
      description: null,
      priority: "high",
      due_date: null,
    });
  });

  it("rejects over-long titles", async () => {
    const onSubmit = vi.fn();
    render(<TaskForm submitLabel="Save" onSubmit={onSubmit} onCancel={() => {}} />);
    await userEvent.click(screen.getByLabelText(/title/i));
    await userEvent.paste("x".repeat(201));
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(screen.getByText(/at most 200/)).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
