import { describe, expect, it } from "vitest";
import {
  formatAmountInput,
  formatChangePercent,
  formatCurrency,
  formatNumber,
  formatRate,
  toFormattedAmountCaret,
  toRawAmount,
  toRawAmountCaret,
} from "./format";

describe("formatCurrency", () => {
  it("formats monetary values with fixed cents", () => {
    expect(formatCurrency(1234.5, "USD")).toBe("$1,234.50");
  });
});

describe("formatNumber", () => {
  it("formats numbers with grouped thousands and at most two decimals", () => {
    expect(formatNumber(1234.567)).toBe("1,234.57");
  });
});

describe("formatRate", () => {
  it("keeps six significant digits so tiny and large rates both read", () => {
    expect(formatRate(1450.123456)).toBe("1,450.12");
    expect(formatRate(0.000694444)).toBe("0.000694444");
  });
});

describe("formatChangePercent", () => {
  it("signs the change and keeps two decimals", () => {
    expect(formatChangePercent(3.5714)).toBe("+3.57%");
    expect(formatChangePercent(-0.5)).toBe("-0.50%");
    expect(formatChangePercent(0)).toBe("0.00%");
  });
});

describe("formatAmountInput", () => {
  it("groups thousands in the whole part", () => {
    expect(formatAmountInput("1234")).toBe("1,234");
    expect(formatAmountInput("1234567.89")).toBe("1,234,567.89");
    expect(formatAmountInput("999")).toBe("999");
  });

  it("keeps the decimals exactly as typed", () => {
    expect(formatAmountInput("1234.")).toBe("1,234.");
    expect(formatAmountInput("1234.50")).toBe("1,234.50");
    expect(formatAmountInput("0.")).toBe("0.");
    expect(formatAmountInput("0.12345")).toBe("0.12345");
  });

  it("leaves empty and non-numeric values unchanged", () => {
    expect(formatAmountInput("")).toBe("");
    expect(formatAmountInput("1e+21")).toBe("1e+21");
  });
});

describe("toRawAmount", () => {
  it("removes the thousands separators", () => {
    expect(toRawAmount("1,234,567.89")).toBe("1234567.89");
    expect(toRawAmount("")).toBe("");
  });

  it("ignores the trailing display thin space", () => {
    expect(toRawAmount("1,234,567.89\u2009")).toBe("1234567.89");
  });
});

describe("toRawAmountCaret", () => {
  it("skips the separators before the caret", () => {
    expect(toRawAmountCaret("1,234,567", 0)).toBe(0);
    expect(toRawAmountCaret("1,234,567", 2)).toBe(1);
    expect(toRawAmountCaret("1,234,567", 3)).toBe(2);
    expect(toRawAmountCaret("1,234,567", 9)).toBe(7);
  });
});

describe("toFormattedAmountCaret", () => {
  it("places the caret right after the same raw character", () => {
    expect(toFormattedAmountCaret("1,234,567", 0)).toBe(0);
    expect(toFormattedAmountCaret("1,234,567", 1)).toBe(1);
    expect(toFormattedAmountCaret("1,234,567", 2)).toBe(3);
    expect(toFormattedAmountCaret("1,234,567", 7)).toBe(9);
  });
});
