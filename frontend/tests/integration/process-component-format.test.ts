import { describe, expect, it } from "vitest";
import {
  modelReferenceName,
  parseProcessCall,
  readParameters,
  simpleTypeNames,
} from "../../src/components/process-component-format";

describe("parameter display", () => {
  it("uses the schema type before a Java type hint or reference", () => {
    expect(
      readParameters({
        properties: {
          tags: { type: "array", items: { type: "string" } },
          failure: {
            type: "object",
            "x-java-type": "example.BpmError",
            description: "The process error",
          },
          value: { "x-java-type": "example.Value", $ref: "#/$defs/Value" },
          model: { $ref: "#/$defs/Model~1Name~01" },
        },
      }),
    ).toEqual([
      { name: "tags", type: "array" },
      { name: "failure", type: "object", description: "The process error" },
      { name: "value", type: "example.Value" },
      { name: "model", type: "Model/Name~1" },
    ]);
  });

  it("leaves absent parameters empty but reports untyped parameters by name", () => {
    expect(readParameters(undefined)).toEqual([]);
    expect(readParameters({ type: "object" })).toEqual([]);
    expect(() => readParameters({ properties: { query: {} } })).toThrow(
      'Process report parameter "query" has no type',
    );
  });

  it("reports malformed property maps and entries", () => {
    expect(() => readParameters({ properties: [] })).toThrow(
      "Invalid process report schema properties",
    );
    expect(() => readParameters({ properties: { query: null } })).toThrow(
      'Invalid process report parameter "query"',
    );
  });
});

describe("model references", () => {
  it("recognizes only direct references to local model definitions", () => {
    expect(modelReferenceName("#/$defs/Model~1Name~01")).toBe("Model/Name~1");
    expect(modelReferenceName("#/$defs/Model/properties/id")).toBeUndefined();
    expect(modelReferenceName("other.json#/$defs/Model")).toBeUndefined();
  });
});

describe("process call display", () => {
  it.each([
    ["Jira/issues/Get:call(String)", "Jira", "issues/Get"],
    ["Jira:call(String)", "Jira", ""],
    ["call(String)", "", ""],
  ])("separates the group and path from %s", (call, group, prefix) => {
    expect(parseProcessCall(call)).toEqual({
      group,
      prefix,
      signature: "call(String)",
    });
  });

  it("shortens qualified types without changing generics, arrays, or separators", () => {
    expect(
      simpleTypeNames("call(java.util.List<example.Outer$Inner[]>,String)"),
    ).toBe("call(List<Outer$Inner[]>,String)");
  });
});
