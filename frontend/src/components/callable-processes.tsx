import { Code, H4, H5 } from "@/components/ui/typography";
import type { CallableModel, CallableProcess } from "@/data/product-types";
import type { Lang } from "@/translation/ui";
import { useTranslation } from "react-i18next";

function ParameterList({
  parameters,
}: {
  parameters: NonNullable<CallableProcess["inputParameters"]>;
}) {
  if (parameters.length === 0) return null;

  return (
    <ul className="list-disc space-y-0.5 pl-5">
      {parameters.map(({ name: parameterName, type, description }) => (
        <li key={parameterName}>
          {parameterName}: {type}
          {description && (
            <p className="text-muted-foreground text-sm">{description}</p>
          )}
        </li>
      ))}
    </ul>
  );
}

function ParameterGroup({
  name,
  parameters,
}: {
  name: "input" | "output";
  parameters: NonNullable<CallableProcess["inputParameters"]>;
}) {
  if (parameters.length === 0) return null;

  return (
    <li>
      {name}
      <ParameterList parameters={parameters} />
    </li>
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

  return (
    <>
      {processes.length > 0 && (
        <section className="space-y-2">
          <H4>{t("productDetails.tabs.processes")}</H4>
          <ul className="list-disc space-y-1 pl-5">
            {processes.map(
              ({
                name,
                processCall,
                description,
                inputParameters = [],
                outputParameters = [],
              }) => (
                <li key={processCall}>
                  <Code>{processCall}</Code>
                  {name !== processCall && (
                    <span className="text-muted-foreground"> ({name})</span>
                  )}
                  {description && (
                    <p className="text-muted-foreground text-sm">
                      {description}
                    </p>
                  )}
                  {(inputParameters.length > 0 ||
                    outputParameters.length > 0) && (
                    <ul className="text-muted-foreground list-disc space-y-0.5 pl-5 text-sm">
                      <ParameterGroup
                        name="input"
                        parameters={inputParameters}
                      />
                      <ParameterGroup
                        name="output"
                        parameters={outputParameters}
                      />
                    </ul>
                  )}
                </li>
              ),
            )}
          </ul>
        </section>
      )}
      {models.length > 0 && (
        <section className="space-y-2">
          <H5>{t("productDetails.tabs.models")}</H5>
          <ul className="space-y-1">
            {models.map(({ name, description, details }) => (
              <li key={name}>
                <details>
                  <summary className="cursor-pointer">{name}</summary>
                  {description && (
                    <p className="text-muted-foreground pl-5 text-sm">
                      {description}
                    </p>
                  )}
                  <ParameterList parameters={details} />
                </details>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
