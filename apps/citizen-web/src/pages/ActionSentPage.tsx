import { Link, useParams } from "react-router-dom";
import { Layout } from "@/layouts/Layout";
import { Page } from "@/components/common/Page";

const copy = {
  "follow-up": {
    title: "Follow-up sent",
    body: "Your message has been added to",
    note: "You'll receive a notification when an update is available. There is no need to submit a new request.",
  },
  escalation: {
    title: "Escalation requested",
    body: "Your escalation request for",
    note: "You'll receive a notification about the review outcome. Escalation does not create a new service request.",
  },
  information: {
    title: "Information sent",
    body: "Your response was added to",
    note: "We'll review the information and notify you when the request progresses.",
  },
} as const;

export function ActionSentPage() {
  const { reference, kind } = useParams();
  const content =
    copy[kind as keyof typeof copy] ?? copy["follow-up"];

  return (
    <Layout portal>
      <Page>
        <div className="receipt panel">
          <span className="success-mark">✓</span>
          <h1>{content.title}</h1>
          <p>
            {content.body} {reference}
            {kind === "escalation" ? " has been received." : "."}
          </p>
          <div className="notice">{content.note}</div>
          <div className="actions">
            <Link className="button" to="/notifications">
              View Notifications
            </Link>
            <Link className="button secondary" to="/cases">
              Back to My Requests
            </Link>
          </div>
        </div>
      </Page>
    </Layout>
  );
}
