import { H4, H5, H6 } from "@/components/ui/typography";
import type { CallableModel, CallableProcess } from "@/data/product-types";
import type { Lang } from "@/translation/ui";
import { IconChevronDown } from "@tabler/icons-react";
import { useTranslation } from "react-i18next";

function ParameterList({
  parameters,
}: {
  parameters: NonNullable<CallableProcess["inputParameters"]>;
}) {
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
  parameters: NonNullable<CallableProcess["inputParameters"]>;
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

export default function CallableProcesses({
  processes,
  models = [],
  lang,
}: {
  processes: CallableProcess[];
  models?: CallableModel[];
  lang: Lang;
}) {
  const { t } = useTranslation(undefined, { lng: lang });

  if (processes.length === 0 && models.length === 0) return null;

  const processGroups = new Map<string, CallableProcess[]>();
  for (const process of processes) {
    const { group: groupName } = parseProcessCall(process.processCall);
    const group = processGroups.get(groupName) ?? [];
    group.push(process);
    processGroups.set(groupName, group);
  }

  return (
    <>
      {processes.length > 0 && (
        <section className="space-y-3">
          <H4>{t("productDetails.tabs.processes")}</H4>
          <div className="space-y-5">
            {[...processGroups].map(([namespace, groupedProcesses]) => (
              <section key={namespace} className="space-y-2">
                {namespace && <H5 className="text-n900">{namespace}</H5>}
                <div className="space-y-2">
                  {groupedProcesses.map(
                    ({
                      processCall,
                      description,
                      inputParameters = [],
                      outputParameters = [],
                    }) => (
                      <details
                        key={processCall}
                        className="group border-border bg-card overflow-hidden rounded-lg border"
                      >
                        <summary className="hover:bg-muted/40 focus-visible:outline-ring flex cursor-pointer list-none items-center gap-3 px-4 py-3 focus-visible:outline-2 focus-visible:outline-offset-2 [&::-webkit-details-marker]:hidden">
                          <div className="min-w-0 flex-1 sm:flex sm:items-baseline sm:gap-4">
                            <div className="shrink-0">
                              <ProcessName processCall={processCall} />
                            </div>
                            {description && (
                              <p className="text-muted-foreground mt-1 text-sm sm:mt-0">
                                {description}
                              </p>
                            )}
                          </div>
                          <IconChevronDown className="text-muted-foreground size-4 shrink-0 transition-transform group-open:rotate-180" />
                        </summary>
                        <div className="border-border space-y-5 border-t px-4 py-4">
                          <ParameterGroup
                            label={t("productDetails.tabs.inputParameters")}
                            parameters={inputParameters}
                          />
                          <ParameterGroup
                            label={t("productDetails.tabs.outputParameters")}
                            parameters={outputParameters}
                          />
                        </div>
                      </details>
                    ),
                  )}
                </div>
              </section>
            ))}
          </div>
        </section>
      )}
      {models.length > 0 && (
        <section className="space-y-3">
          <H5>{t("productDetails.tabs.models")}</H5>
          <div className="space-y-2">
            {models.map(({ name, description, details }) => (
              <details
                key={name}
                className="group border-border bg-card overflow-hidden rounded-lg border"
              >
                <summary className="hover:bg-muted/40 focus-visible:outline-ring flex cursor-pointer list-none items-center gap-3 px-4 py-3 focus-visible:outline-2 focus-visible:outline-offset-2 [&::-webkit-details-marker]:hidden">
                  <span className="font-code flex-1 font-semibold">{name}</span>
                  <IconChevronDown className="text-muted-foreground size-4 shrink-0 transition-transform group-open:rotate-180" />
                </summary>
                <div className="border-border space-y-3 border-t px-4 py-4">
                  {description && (
                    <p className="text-muted-foreground text-sm">
                      {description}
                    </p>
                  )}
                  <ParameterList parameters={details} />
                </div>
              </details>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
