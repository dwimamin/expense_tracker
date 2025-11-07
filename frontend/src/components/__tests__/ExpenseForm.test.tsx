import userEvent from "@testing-library/user-event";
import { render, screen, waitFor } from "@testing-library/react";

import { ExpenseForm } from "@/components/ExpenseForm";

const categories = [
  { id: 1, name: "Food", userId: 1, isDefault: false, createdAt: "", updatedAt: "" },
  { id: 2, name: "Transport", userId: 1, isDefault: false, createdAt: "", updatedAt: "" },
];

describe("ExpenseForm", () => {
  it("submits expense data", async () => {
    const user = userEvent.setup();
    const handleSubmit = vi.fn().mockResolvedValue(undefined);

    render(
      <ExpenseForm
        categories={categories}
        onSubmit={handleSubmit}
      />,
    );

    await user.clear(screen.getByLabelText(/Description/i));
    await user.type(screen.getByLabelText(/Description/i), "Makan siang");
    await user.clear(screen.getByLabelText(/Amount/i));
    await user.type(screen.getByLabelText(/Amount/i), "45000");
    await user.clear(screen.getByLabelText(/Date/i));
    await user.type(screen.getByLabelText(/Date/i), "2025-11-05");
    await user.selectOptions(screen.getByLabelText(/Category/i), "2");
    await user.type(screen.getByLabelText(/Notes/i), "Nasi goreng");

    await user.click(screen.getByRole("button", { name: /Save Expense/i }));

    await waitFor(() => {
      expect(handleSubmit).toHaveBeenCalledWith({
        description: "Makan siang",
        amount: 45000,
        spentAt: "2025-11-05",
        categoryId: 2,
        notes: "Nasi goreng",
      });
    });
  });
});

