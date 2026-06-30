import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import TaskList from "./TaskList";

const task = {
  _id: "task-1",
  title: "Write README",
  description: "Document setup",
  status: "pending",
  createdAt: "2026-06-29T12:00:00.000Z"
};

describe("TaskList", () => {
  it("shows loading and empty states", () => {
    const handlers = { onEdit: vi.fn(), onDelete: vi.fn(), onStatusChange: vi.fn() };
    const { rerender } = render(<TaskList tasks={[]} loading={true} {...handlers} />);

    expect(screen.getByText("Loading tasks...")).toBeInTheDocument();

    rerender(<TaskList tasks={[]} loading={false} {...handlers} />);
    expect(screen.getByText("No tasks match the current view.")).toBeInTheDocument();
  });

  it("renders a task and calls edit, delete, and status handlers", () => {
    const onEdit = vi.fn();
    const onDelete = vi.fn();
    const onStatusChange = vi.fn();

    render(
      <TaskList
        tasks={[task]}
        loading={false}
        onEdit={onEdit}
        onDelete={onDelete}
        onStatusChange={onStatusChange}
      />
    );

    expect(screen.getByText("Write README")).toBeInTheDocument();
    expect(screen.getByText("Document setup")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /edit/i }));
    expect(onEdit).toHaveBeenCalledWith(task);

    fireEvent.click(screen.getByRole("button", { name: /delete/i }));
    expect(onDelete).toHaveBeenCalledWith("task-1");

    fireEvent.change(screen.getByLabelText(/move to/i), { target: { value: "completed" } });
    expect(onStatusChange).toHaveBeenCalledWith(task, "completed");
  });
});