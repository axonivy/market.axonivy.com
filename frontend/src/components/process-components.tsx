import { H4, H5, H6 } from "@/components/ui/typography";
import type {
  ProcessElement,
  ProcessReport,
  ProcessSchema,
} from "@/data/process-report";
import type { Lang } from "@/translation/ui";
import { IconChevronDown } from "@tabler/icons-react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";

type Parameter = { name: string; type: string; description?: string };
type CallableElement = ProcessElement & { config: { processCall: string } };
type ProgramElement = ProcessElement & { config: { javaClass: string } };
type ModelDefinitions = Map<string, ProcessSchema>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readParameters(schema: ProcessSchema | null | undefined): Parameter[] {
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
    const referenceType =
      typeof property.$ref === "string"
        ? property.$ref
            .split("/")
            .at(-1)
            ?.replaceAll("~1", "/")
            .replaceAll("~0", "~")
        : undefined;
    const type =
      typeof property.type === "string"
        ? property.type
        : typeof property["x-java-type"] === "string"
          ? property["x-java-type"]
          : referenceType;
    if (!type)
      throw new Error(`Process report parameter "${name}" has no type`);
    return {
      name,
      type,
      ...(typeof property.description === "string" && {
        description: property.description,
      }),
    };
  });
}

function modelReferenceName(ref: unknown): string | undefined {
  const prefix = "#/$defs/";
  if (typeof ref !== "string" || !ref.startsWith(prefix)) return;
  const name = ref.slice(prefix.length);
  if (name && !name.includes("/")) {
    return name.replaceAll("~1", "/").replaceAll("~0", "~");
  }
}

function collectModelReferences(value: unknown, names: Set<string>): void {
  if (Array.isArray(value)) {
    value.forEach((item) => collectModelReferences(item, names));
    return;
  }
  if (!isRecord(value)) return;
  const name = modelReferenceName(value.$ref);
  if (name) names.add(name);
  Object.values(value).forEach((item) => collectModelReferences(item, names));
}

function referencedModels(
  definitions: ProcessReport["$defs"],
  names: Set<string>,
): ModelDefinitions {
  const models: ModelDefinitions = new Map();
  // Set iteration visits newly added names once, including through cycles.
  for (const name of names) {
    const definition = definitions?.[name];
    if (!isRecord(definition)) {
      throw new Error(`Process report references missing model "${name}"`);
    }
    models.set(name, definition);
    collectModelReferences(definition, names);
  }
  return models;
}

function configurationSchema(
  program: ProgramElement,
  models: ModelDefinitions,
): ProcessSchema | undefined {
  const userConfig = program.config.userConfig;
  if (userConfig === undefined) return;
  if (!isRecord(userConfig) || !isRecord(userConfig.type)) {
    throw new Error(
      `Invalid user configuration for "${program.config.javaClass}"`,
    );
  }
  const schema = userConfig.type;
  if (schema.$ref === undefined) return schema;
  const name = modelReferenceName(schema.$ref);
  const definition = name && models.get(name);
  if (!definition) {
    throw new Error(
      `Invalid user configuration reference for "${program.config.javaClass}"`,
    );
  }
  return definition;
}

function ParameterList({ parameters }: { parameters: Parameter[] }) {
  if (parameters.length === 0) return null;

  return (
    <ul className="divide-border divide-y">
      {parameters.map(({ name: parameterName, type, description }) => (
        <li
          key={parameterName}
          className="flex flex-wrap items-baseline gap-x-4 gap-y-1 py-3 first:pt-0"
        >
          <div className="flex shrink-0 items-baseline gap-2">
            <span className="font-code text-sm font-semibold">
              {parameterName}
            </span>
            <span className="bg-muted text-muted-foreground font-code rounded px-1.5 py-0.5 text-xs">
              {type}
            </span>
          </div>
          {description && (
            <p className="text-muted-foreground min-w-0 text-sm">
              {description}
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}

function ParameterGroup({
  label,
  parameters,
}: {
  label: string;
  parameters: Parameter[];
}) {
  if (parameters.length === 0) return null;

  return (
    <section>
      <H6 className="mb-2">{label}</H6>
      <ParameterList parameters={parameters} />
    </section>
  );
}

function ProcessName({ processCall }: { processCall: string }) {
  const { prefix, signature } = parseProcessCall(processCall);

  return (
    <span className="flex min-w-0 items-baseline gap-2">
      {prefix && (
        <span className="text-muted-foreground font-medium">{prefix}</span>
      )}
      <span className="font-code font-semibold" title={signature}>
        {simpleTypeNames(signature)}
      </span>
    </span>
  );
}

function parseProcessCall(processCall: string) {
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

function simpleTypeNames(signature: string): string {
  return signature.replaceAll(
    /[A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)+/g,
    (qualifiedName) => qualifiedName.slice(qualifiedName.lastIndexOf(".") + 1),
  );
}

function ComponentDetails({
  title,
  description,
  children,
}: {
  title: ReactNode;
  description?: string;
  children: ReactNode;
}) {
  return (
    <details className="group border-border bg-card overflow-hidden rounded-lg border">
      <summary className="hover:bg-muted/40 focus-visible:outline-ring flex cursor-pointer list-none items-center gap-3 px-4 py-3 focus-visible:outline-2 focus-visible:outline-offset-2 [&::-webkit-details-marker]:hidden">
        <div className="min-w-0 flex-1 sm:flex sm:items-baseline sm:gap-4">
          <div className="shrink-0">{title}</div>
          {description && (
            <p className="text-muted-foreground mt-1 text-sm sm:mt-0">
              {description}
            </p>
          )}
        </div>
        <IconChevronDown className="text-muted-foreground size-4 shrink-0 transition-transform group-open:rotate-180" />
      </summary>
      <div className="border-border space-y-5 border-t px-4 py-4">
        {children}
      </div>
    </details>
  );
}

export default function ProcessComponents({
  report,
  lang,
}: {
  report: ProcessReport;
  lang: Lang;
}) {
  const { t } = useTranslation(undefined, { lng: lang });

  const processes = new Map<string, CallableElement>();
  const programs = new Map<string, ProgramElement>();
  const modelNames = new Set<string>();
  for (const element of report.elements) {
    if (!isRecord(element)) throw new Error("Invalid process report element");
    if (element.type === "ProgramInterface") {
      if (
        !isRecord(element.config) ||
        typeof element.config.javaClass !== "string" ||
        !element.config.javaClass
      ) {
        throw new Error("Invalid ProgramInterface in process report");
      }
      const { javaClass } = element.config;
      if (!programs.has(javaClass)) {
        programs.set(javaClass, {
          ...element,
          config: { ...element.config, javaClass },
        });
        collectModelReferences(element.config.userConfig?.type, modelNames);
      }
      continue;
    }
    if (element.type !== "SubProcessCall") continue;
    if (
      typeof element.name !== "string" ||
      !isRecord(element.config) ||
      typeof element.config.processCall !== "string"
    ) {
      throw new Error("Invalid SubProcessCall in process report");
    }
    collectModelReferences(element.param, modelNames);
    collectModelReferences(element.result, modelNames);
    if (!processes.has(element.config.processCall)) {
      processes.set(element.config.processCall, {
        ...element,
        config: { ...element.config, processCall: element.config.processCall },
      });
    }
  }
  const models = referencedModels(report.$defs, modelNames);
  const modelEntries = [...models].sort(([a], [b]) =>
    a < b ? -1 : a > b ? 1 : 0,
  );

  if (processes.size === 0 && programs.size === 0) return null;

  const processGroups = new Map<string, CallableElement[]>();
  for (const process of processes.values()) {
    const { group: groupName } = parseProcessCall(process.config.processCall);
    const group = processGroups.get(groupName) ?? [];
    group.push(process);
    processGroups.set(groupName, group);
  }

  return (
    <>
      {processes.size > 0 && (
        <section className="space-y-3">
          <H4>{t("productDetails.tabs.processes")}</H4>
          <div className="space-y-5">
            {[...processGroups].map(([namespace, groupedProcesses]) => (
              <section key={namespace} className="space-y-2">
                {namespace && <H5 className="text-n900">{namespace}</H5>}
                <div className="space-y-2">
                  {groupedProcesses.map(
                    ({
                      config: { processCall },
                      description,
                      param,
                      result,
                    }) => (
                      <ComponentDetails
                        key={processCall}
                        title={<ProcessName processCall={processCall} />}
                        description={description}
                      >
                        <ParameterGroup
                          label={t("productDetails.tabs.inputParameters")}
                          parameters={readParameters(param)}
                        />
                        <ParameterGroup
                          label={t("productDetails.tabs.outputParameters")}
                          parameters={readParameters(result)}
                        />
                      </ComponentDetails>
                    ),
                  )}
                </div>
              </section>
            ))}
          </div>
        </section>
      )}
      {programs.size > 0 && (
        <section className="space-y-3">
          <H4>{t("productDetails.tabs.programElements")}</H4>
          <div className="space-y-2">
            {[...programs.values()].map((program) => {
              const {
                name,
                description,
                config: { javaClass },
              } = program;
              return (
                <ComponentDetails
                  key={javaClass}
                  title={
                    <span className="font-semibold">
                      {name || simpleTypeNames(javaClass)}
                    </span>
                  }
                  description={description}
                >
                  <p className="text-muted-foreground text-sm">
                    <code className="font-code wrap-anywhere">{javaClass}</code>
                  </p>
                  <ParameterGroup
                    label={t("productDetails.tabs.userConfiguration")}
                    parameters={readParameters(
                      configurationSchema(program, models),
                    )}
                  />
                </ComponentDetails>
              );
            })}
          </div>
        </section>
      )}
      {models.size > 0 && (
        <section className="space-y-3">
          <H5>{t("productDetails.tabs.models")}</H5>
          <div className="space-y-2">
            {modelEntries.map(([name, definition]) => (
              <details
                key={name}
                className="group border-border bg-card overflow-hidden rounded-lg border"
              >
                <summary className="hover:bg-muted/40 focus-visible:outline-ring flex cursor-pointer list-none items-center gap-3 px-4 py-3 focus-visible:outline-2 focus-visible:outline-offset-2 [&::-webkit-details-marker]:hidden">
                  <span className="font-code flex-1 font-semibold">{name}</span>
                  <IconChevronDown className="text-muted-foreground size-4 shrink-0 transition-transform group-open:rotate-180" />
                </summary>
                <div className="border-border space-y-3 border-t px-4 py-4">
                  {definition.description && (
                    <p className="text-muted-foreground text-sm">
                      {definition.description}
                    </p>
                  )}
                  <ParameterList parameters={readParameters(definition)} />
                </div>
              </details>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
