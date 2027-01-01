import { type Loan } from "~/lib/ripple";

// A GradBuddy response saved on January 1, 2027, used only until a visitor
// asks for their own school. The page names the school and income beside it.
export const EXAMPLE_LOAN: Loan = {
  monthlyPayment: 1277,
  totalBorrowed: 68154,
  repaymentMonths: 77,
};

export const EXAMPLE_STUDENT = {
  major: "Economics",
  college: "the University of Texas at Austin",
  familyIncome: 42000,
};
