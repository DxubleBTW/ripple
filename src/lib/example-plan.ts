import { type Loan } from "~/lib/ripple";

// A GradBuddy response saved during development, used only until a visitor
// asks for their own school. The page names the school and income beside it.
export const EXAMPLE_LOAN: Loan = {
  monthlyPayment: 1237,
  totalBorrowed: 46474,
  repaymentMonths: 49,
};

export const EXAMPLE_STUDENT = {
  major: "Economics",
  college: "the University of Minnesota",
  familyIncome: 30000,
};
