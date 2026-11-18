import { Code, H4 } from "@/components/ui/typography";
import type { CallableProcess } from "@/data/product-types";
import type { Lang } from "@/translation/ui";
import { useTranslation } from "react-i18next";

export default function CallableProcesses({
  processes,
  lang,
}: {
  processes: CallableProcess[];
  lang: Lang;
}) {
  const { t } = useTranslation(undefined, { lng: lang });

  if (processes.length === 0) return null;

  return (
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
                <p className="text-muted-foreground text-sm">{description}</p>
              )}
              {(inputParameters.length > 0 || outputParameters.length > 0) && (
                <ul className="text-muted-foreground list-disc space-y-0.5 pl-5 text-sm">
                  {inputParameters.length > 0 && (
                    <li>
                      input
                      <ul className="list-disc space-y-0.5 pl-5">
                        {inputParameters.map(
                          ({ name: parameterName, type, description }) => (
                            <li key={parameterName}>
                              {parameterName}: {type}
                              {description && (
                                <p className="text-muted-foreground text-sm">
                                  {description}
                                </p>
                              )}
                            </li>
                          ),
                        )}
                      </ul>
                    </li>
                  )}
                  {outputParameters.length > 0 && (
                    <li>
                      output
                      <ul className="list-disc space-y-0.5 pl-5">
                        {outputParameters.map(
                          ({ name: parameterName, type, description }) => (
                            <li key={parameterName}>
                              {parameterName}: {type}
                              {description && (
                                <p className="text-muted-foreground text-sm">
                                  {description}
                                </p>
                              )}
                            </li>
                          ),
                        )}
                      </ul>
                    </li>
                  )}
                </ul>
              )}
            </li>
          ),
        )}
      </ul>
    </section>
  );
}
