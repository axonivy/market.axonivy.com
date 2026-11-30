export type Parameter = { name: string; type: string; description?: string };

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function decodePointerToken(token: string): string {
  return token.replaceAll("~1", "/").replaceAll("~0", "~");
}

export function modelReferenceName(ref: unknown): string | undefined {
  const prefix = "#/$defs/";
  if (typeof ref !== "string" || !ref.startsWith(prefix)) return;
  const token = ref.slice(prefix.length);
  if (token && !token.includes("/")) return decodePointerToken(token);
}

function parameterType(property: Record<string, unknown>): string | undefined {
  if (typeof property.type === "string") return property.type;
  if (typeof property["x-java-type"] === "string")
    return property["x-java-type"];
  if (typeof property.$ref === "string") {
    return decodePointerToken(
      property.$ref.slice(property.$ref.lastIndexOf("/") + 1),
    );
  }
}

export function readParameters(schema: unknown): Parameter[] {
  if (schema == null) return [];
  if (!isRecord(schema)) throw new Error("Invalid process report schema");
  if (schema.properties === undefined) return [];
  if (!isRecord(schema.properties)) {
    throw new Error("Invalid process report schema properties");
  }
  return Object.entries(schema.properties).map(([name, property]) => {
    if (!isRecord(property)) {
      throw new Error(`Invalid process report parameter "${name}"`);
    }
    const type = parameterType(property);
    if (!type)
      throw new Error(`Process report parameter "${name}" has no type`);
    const { description } = property;
    return typeof description === "string"
      ? { name, type, description }
      : { name, type };
  });
}

export function parseProcessCall(processCall: string) {
  const separator = processCall.indexOf(":");
  const namespace = separator === -1 ? "" : processCall.slice(0, separator);
  const signature =
    separator === -1 ? processCall : processCall.slice(separator + 1);
  const slash = namespace.indexOf("/");

  return {
    group: slash === -1 ? namespace : namespace.slice(0, slash),
    prefix: slash === -1 ? "" : namespace.slice(slash + 1),
    signature,
  };
}

export function simpleTypeNames(signature: string): string {
  return signature.replaceAll(
    /[A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)+/g,
    (qualifiedName) => qualifiedName.slice(qualifiedName.lastIndexOf(".") + 1),
  );
}
