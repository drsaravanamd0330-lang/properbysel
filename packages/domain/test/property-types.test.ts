import { describe, it, expect } from "vitest";
import { carryAttributes, customDetails, typeCode, typeLabel, type PropertyField } from "../src";

const field = (key: string, type: PropertyField["type"], extra: Partial<PropertyField> = {}): PropertyField => ({ key, label: key, type, required: false, isActive: true, ...extra });

describe("property types", () => {
  it("names", () => {
    expect(typeCode("Row house / Townhouse")).toBe("ROW_HOUSE_TOWNHOUSE");
    expect(typeLabel("SHOP")).toBe("Shop / Showroom");
    expect(typeLabel("FARM_STAY")).toBe("Farm stay");
    expect(typeLabel(null)).toBe("Property");
  });
  it("shows only values that fit their field, including fields no longer asked for", () => {
    const fields = [field("c_a", "NUMBER", { unit: "ft" }), field("c_b", "YES_NO"), field("c_c", "TEXT", { isActive: false }), field("c_d", "CHOICE")];
    expect(customDetails(fields, { c_a: 12, c_b: false, c_c: "old", c_d: "", c_x: "?" }).map((d) => d.value)).toEqual(["12 ft", "No", "old"]);
    expect(customDetails(fields, { c_a: "12", c_b: "yes", c_c: 5 })).toEqual([]);
  });
  it("carries built-in answers between types of one group and never the old type's own details", () => {
    expect(carryAttributes({ bedrooms: 2, c_a: 1 }, "RESIDENTIAL", "RESIDENTIAL")).toEqual({ bedrooms: 2 });
    expect(carryAttributes({ bedrooms: 2 }, "RESIDENTIAL", "LAND")).toEqual({});
  });
});
