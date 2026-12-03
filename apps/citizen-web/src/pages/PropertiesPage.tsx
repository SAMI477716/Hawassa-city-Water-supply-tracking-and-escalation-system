import { useApp } from "@/context/AppContext";
import { Layout } from "@/layouts/Layout";
import { Page } from "@/components/common/Page";
import { Icon } from "@/components/common/Icon";
import { Empty } from "@/components/common/Empty";

export function PropertiesPage() {
  const { state, t, isLiveApiMode } = useApp();
  return (
    <Layout portal>
      <Page>
        <div className="page-title">
          <div>
            <span className="eyebrow">Household</span>
            <h1>{t.properties}</h1>
            <p>One household account can manage multiple linked homes.</p>
          </div>
          <button className="button" disabled>
            Link another property
          </button>
        </div>
        {state.properties.length ? (
          <div className="card-grid">
            {state.properties.map((item) => (
              <article className="panel property-card" key={item.id}>
                <Icon name="home" />
                <div>
                  <h2>{item.label}</h2>
                  <p>{item.address}</p>
                  <small>
                    Customer number: {item.customerNumber ?? "Not assigned"}
                  </small>
                </div>
                <span className="status status-closed">Verified</span>
              </article>
            ))}
          </div>
        ) : (
          <div className="panel">
            <Empty
              title="No linked properties yet"
              body="Ask your Hawassa Water branch to link a water-service property to your household."
            />
          </div>
        )}
        {!isLiveApiMode && (
          <div className="notice">
            Property link review is staff-controlled in the demo. Conflicting
            ownership cannot be approved concurrently.
          </div>
        )}
      </Page>
    </Layout>
  );
}
