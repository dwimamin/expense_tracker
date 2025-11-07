import userEvent from "@testing-library/user-event";
import { render, screen } from "@testing-library/react";

import { FiltersBar } from "@/components/FiltersBar";
import type { ExpenseFilters } from "@/hooks/useExpenses";

const categories = [
  { id: 1, name: "Food", userId: 1, isDefault: false, createdAt: "", updatedAt: "" },
  { id: 2, name: "Transport", userId: 1, isDefault: false, createdAt: "", updatedAt: "" },
];

describe("FiltersBar", () => {
  it("calls onChange when filters update", async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    const filters: ExpenseFilters = { startDate: "2025-11-01", endDate: "2025-11-30" };

    render(
      <FiltersBar
        filters={filters}
        categories={categories}
        onChange={handleChange}
        onReset={vi.fn()}
      />,
    );

    await user.type(screen.getByLabelText(/Dari tanggal/i), "2025-11-05");
    await user.selectOptions(screen.getByLabelText(/Kategori/i), "2");

    expect(handleChange).toHaveBeenCalledTimes(2);
  });

  it("calls onReset when reset button clicked", async () => {
    const user = userEvent.setup();
    const handleReset = vi.fn();

    render(
      <FiltersBar
        filters={{}}
        categories={categories}
        onChange={vi.fn()}
        onReset={handleReset}
      />,
    );

    await user.click(screen.getByRole("button", { name: /Reset filter/i }));
    expect(handleReset).toHaveBeenCalled();
  });
});

