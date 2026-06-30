import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import TaskForm from "./TaskForm";

function renderForm(overrides = {}) {
  const props = {
    form: { title: "", description: "", status: "pending" },
    setForm: vi.fn(),
    editingTask: null,
    saving: false,
    onCancel: vi.fn(),
    onSubmit: vi.fn((event) => event.preventDefault()),
    ...overrides
  };

  render(<TaskForm {...props} />);
  return props;
}

describe("TaskForm", () => {
  it("renders create mode and submits the form", () => {
    const props = renderForm({ form: { title: "New task", description: "", status: "pending" } });

    expect(screen.getByRole("heading", { name: /create task/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /add task/i }));

    expect(props.onSubmit).toHaveBeenCalled();
  });

  it("renders edit mode and exposes cancel", () => {
    const props = renderForm({
      form: { title: "Existing task", description: "Details", status: "in-progress" },
      editingTask: { _id: "task-1" }
    });

    expect(screen.getByDisplayValue("Existing task")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /edit task/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /cancel/i }));
    expect(props.onCancel).toHaveBeenCalled();
  });
});