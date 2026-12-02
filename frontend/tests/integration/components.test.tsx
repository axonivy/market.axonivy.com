import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import ProcessComponents from "../../src/components/process-components";
import Maven from "../../src/components/maven";
import ProductDetails from "../../src/components/product-details";
import type { ProcessReport } from "../../src/data/process-report";
import type { ProductArtifact } from "../../src/data/product-types";
import "../../src/translation/ui";

const processReport: ProcessReport = {
  elements: [
    {
      type: "SubProcessCall",
      name: "call(NewIssue)",
      config: { processCall: "Jira/GetIssue:call(msgraph.connector.NewIssue)" },
      description: "Retrieve an issue",
      param: {
        properties: {
          issueKey: { type: "string", description: "The issue key" },
        },
      },
      result: {
        properties: {
          issue: { $ref: "#/$defs/Issue", description: "The retrieved issue" },
        },
      },
    },
  ],
  $defs: {
    Issue: {
      properties: { id: { type: "string", description: "Issue identifier" } },
    },
  },
};

const artifacts: ProductArtifact[] = [
  {
    name: "Concrete artifact",
    groupId: "com.axonivy.demo",
    artifactId: "demo-connector",
    type: "iar",
    doc: false,
    isProduct: false,
    versions: [{ version: "1.0.0", url: "https://example.com/demo.iar" }],
  },
];

describe("Component details", () => {
  it("renders Maven artifacts without process components", () => {
    const html = renderToStaticMarkup(
      <Maven
        artifacts={artifacts}
        mainArtifactId="demo-connector"
        productName="Demo"
        version="1.0.0"
        lang="en"
      />,
    );

    expect(html).toContain("Concrete artifact");
    expect(html).not.toContain("Jira/GetIssue:call(String)");
    expect(html).toMatch(/<h4[^>]*>Maven<\/h4>/);
    expect(html).toMatch(/<h5[^>]*>Concrete artifact<\/h5>/);
  });

  it("renders a reported process independently", () => {
    const html = renderToStaticMarkup(
      <ProcessComponents report={processReport} lang="en" />,
    );

    expect(html).toMatch(/<h5[^>]*>Jira<\/h5>/);
    expect(html).toContain("GetIssue");
    expect(html).toContain("call(NewIssue)");
    expect(html).toContain('title="call(msgraph.connector.NewIssue)"');
    expect(html).not.toContain("(call(String))");
    expect(html).toContain("Retrieve an issue");
    expect(html).toContain("issueKey");
    expect(html).toContain("string");
    expect(html).toContain("The issue key");
    expect(html).toContain("The retrieved issue");
    expect(html).toContain("Models");
    expect(html).toContain("Issue");
    expect(html).toContain("id");
    expect(html).toContain("Issue identifier");
    expect(html).toMatch(
      /<details[^>]*><summary[^>]*><span[^>]*>Issue<\/span>/,
    );
    expect(html).not.toMatch(/<details[^>]*open/);
    expect(html.indexOf("issueKey")).toBeGreaterThan(
      html.indexOf("call(NewIssue)"),
    );
    expect(html.indexOf("Models")).toBeGreaterThan(
      html.indexOf("call(NewIssue)"),
    );
    expect(html).toContain(">Input<");
    expect(html).toContain(">Output<");
    expect(html).toMatch(
      /<summary[^>]*>[\s\S]*call\(NewIssue\)[\s\S]*Retrieve an issue/,
    );
    expect(html).not.toMatch(/<details[^>]*open/);
    expect(html).toContain("Processes");
  });

  it("renders processes without input parameter metadata", () => {
    const html = renderToStaticMarkup(
      <ProcessComponents
        report={{
          elements: [
            {
              type: "SubProcessCall",
              name: "call(String)",
              config: { processCall: "Jira/GetIssue:call(String)" },
            },
          ],
        }}
        lang="en"
      />,
    );

    expect(html).toMatch(/<h5[^>]*>Jira<\/h5>/);
    expect(html).toContain("call(String)");
  });

  it("places the process before Maven artifacts in the Components tab", () => {
    const html = renderToStaticMarkup(
      <ProductDetails
        processReport={processReport}
        maven={{
          artifacts,
          mainArtifactId: "demo-connector",
          productName: "Demo",
          version: "1.0.0",
          lang: "en",
        }}
        lang="en"
      />,
    );

    const componentPosition = html.indexOf("call(NewIssue)");
    const artifactPosition = html.indexOf("Concrete artifact");
    expect(componentPosition).toBeGreaterThanOrEqual(0);
    expect(artifactPosition).toBeGreaterThan(componentPosition);
  });

  it("groups processes under each namespace only once", () => {
    const html = renderToStaticMarkup(
      <ProcessComponents
        report={{
          ...processReport,
          elements: [
            ...processReport.elements,
            {
              type: "SubProcessCall",
              name: "delete(String)",
              config: { processCall: "Jira/SearchIssueJQL:delete(String)" },
              description: "Delete an issue",
            },
          ],
        }}
        lang="en"
      />,
    );

    expect(html.match(/<h5[^>]*>Jira<\/h5>/g)).toHaveLength(1);
    expect(html).toContain("call(NewIssue)");
    expect(html).toContain("SearchIssueJQL");
    expect(html).toContain("delete(String)");
  });

  it("combines README, process, and Maven components in one tab", () => {
    const html = renderToStaticMarkup(
      <ProductDetails
        readme={{
          sections: { description: "", components: "README components" },
          baseUrl: "/readme-assets/demo/",
        }}
        processReport={processReport}
        maven={{
          artifacts,
          mainArtifactId: "demo-connector",
          productName: "Demo",
          version: "1.0.0",
          lang: "en",
        }}
        lang="en"
      />,
    );

    expect(html.match(/Components/g)).toHaveLength(2);
    expect(html).toContain("README components");
    expect(html).toContain("call(NewIssue)");
    expect(html).toContain("Concrete artifact");
  });

  it("shows README components without report or Maven components", () => {
    const html = renderToStaticMarkup(
      <ProductDetails
        readme={{
          sections: { description: "", components: "README components" },
          baseUrl: "/readme-assets/demo/",
        }}
        lang="en"
      />,
    );

    expect(html.match(/Components/g)).toHaveLength(2);
    expect(html).toContain("README components");
  });

  it("shows process components without Maven artifacts", () => {
    const html = renderToStaticMarkup(
      <ProductDetails processReport={processReport} lang="en" />,
    );

    expect(html).toContain("Components");
    expect(html).toMatch(/<h5[^>]*>Jira<\/h5>/);
    expect(html).toContain("call(NewIssue)");
  });

  it("ignores other elements and deduplicates callable processes", () => {
    const html = renderToStaticMarkup(
      <ProcessComponents
        report={{
          ...processReport,
          elements: [
            ...processReport.elements,
            processReport.elements[0],
            { type: "Start", name: "start" },
          ],
        }}
        lang="en"
      />,
    );

    expect(
      html.match(/title="call\(msgraph\.connector\.NewIssue\)"/g),
    ).toHaveLength(1);
    expect(html).not.toContain(">start<");
  });

  it("rejects references to missing models", () => {
    expect(() =>
      renderToStaticMarkup(
        <ProcessComponents
          report={{ ...processReport, $defs: {} }}
          lang="en"
        />,
      ),
    ).toThrow('Process report references missing model "Issue"');
  });

  it.each([
    { scenario: "no process report", report: undefined },
    {
      scenario: "a report without documented elements",
      report: { elements: [{ type: "Start", name: "start" }] },
    },
  ])(
    "shows the Components tab with $scenario and no other content",
    ({ report }) => {
      const html = renderToStaticMarkup(
        <ProductDetails processReport={report} lang="en" />,
      );
      expect(html).toContain(">Components<");
    },
  );

  it("shows a Components tab and resolves program configuration from the report", () => {
    const report: ProcessReport = {
      elements: [
        {
          type: "ProgramInterface",
          name: "Smart Workflow Agent",
          config: {
            javaClass: "example.AgenticProcessCall",
            userConfig: { type: { $ref: "#/$defs/AgentSchema" } },
          },
        },
      ],
      $defs: {
        AgentSchema: {
          properties: {
            query: { type: "string", description: "The agent prompt" },
            tool: { $ref: "#/$defs/Tool" },
          },
        },
        Tool: { properties: { toolName: { type: "string" } } },
      },
    };
    const html = renderToStaticMarkup(
      <ProductDetails processReport={report} lang="en" />,
    );

    expect(html).toContain(">Components<");
    const program = html.match(/<details[^>]*>.*?<\/details>/)?.[0];
    expect(program).toContain(">Smart Workflow Agent<");
    expect(program).toContain(">example.AgenticProcessCall<");
    expect(program).toContain(">User Configuration<");
    expect(program).toContain(">query<");
    expect(program).toContain(">The agent prompt<");
    expect(html).toContain(">toolName<");
    expect(html).toMatch(/<summary[^>]*><span[^>]*>Tool<\/span>/);
  });

  it("renders a program without user configuration alongside callable processes", () => {
    const html = renderToStaticMarkup(
      <ProcessComponents
        report={{
          ...processReport,
          elements: [
            ...processReport.elements,
            {
              type: "ProgramInterface",
              config: { javaClass: "example.PlainProgram" },
            },
          ],
        }}
        lang="de"
      />,
    );

    expect(html).toContain(">Prozesse<");
    expect(html).toContain(">Programmelemente<");
    expect(html).toContain(">PlainProgram<");
    expect(html).not.toContain(">Benutzerkonfiguration<");
  });
});
