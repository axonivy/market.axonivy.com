import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import CallableProcesses from "../../src/components/callable-processes";
import Maven from "../../src/components/maven";
import ProductDetails from "../../src/components/product-details";
import type { ProductArtifact } from "../../src/data/product-types";
import "../../src/translation/ui";

const callableProcesses = [
  {
    name: "call(NewIssue)",
    processCall: "Jira/GetIssue:call(msgraph.connector.NewIssue)",
    description: "Retrieve an issue",
    inputParameters: [
      { name: "issueKey", type: "string", description: "The issue key" },
    ],
    outputParameters: [
      { name: "issue", type: "Issue", description: "The retrieved issue" },
    ],
  },
];

const callableModels = [
  {
    name: "Issue",
    details: [{ name: "id", type: "string", description: "Issue identifier" }],
  },
];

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
      <CallableProcesses
        processes={callableProcesses}
        models={callableModels}
        lang="en"
      />,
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

  it("renders cached processes without input parameter metadata", () => {
    const html = renderToStaticMarkup(
      <CallableProcesses
        processes={[
          { name: "call(String)", processCall: "Jira/GetIssue:call(String)" },
        ]}
        lang="en"
      />,
    );

    expect(html).toMatch(/<h5[^>]*>Jira<\/h5>/);
    expect(html).toContain("call(String)");
  });

  it("places the process before Maven artifacts in the Components tab", () => {
    const html = renderToStaticMarkup(
      <ProductDetails
        callableProcesses={callableProcesses}
        callableModels={callableModels}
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
      <CallableProcesses
        processes={[
          ...callableProcesses,
          {
            name: "delete(String)",
            processCall: "Jira/SearchIssueJQL:delete(String)",
            description: "Delete an issue",
          },
        ]}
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
        callableProcesses={callableProcesses}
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
        callableProcesses={[]}
        lang="en"
      />,
    );

    expect(html.match(/Components/g)).toHaveLength(2);
    expect(html).toContain("README components");
  });

  it("shows process components without Maven artifacts", () => {
    const html = renderToStaticMarkup(
      <ProductDetails callableProcesses={callableProcesses} lang="en" />,
    );

    expect(html).toContain("Components");
    expect(html).toMatch(/<h5[^>]*>Jira<\/h5>/);
    expect(html).toContain("call(NewIssue)");
  });
});
