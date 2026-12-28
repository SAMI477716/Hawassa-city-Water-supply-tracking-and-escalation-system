import { Link } from "react-router-dom";
import { categories, WaterCase } from "@hawassa/demo-data";
import { useApp } from "@/context/AppContext";
import { formatDate } from "@/utils/format";
import { Status } from "./Status";

export function CaseTable({ cases }: { cases: WaterCase[] }) {
  const { locale, t } = useApp();
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>{t.colReference}</th>
            <th>{t.colServiceType}</th>
            <th>{t.submitted}</th>
            <th>{t.status}</th>
            <th>
              <span className="sr-only">{t.colOpen}</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {cases.map((item) => (
            <tr key={item.id}>
              <td>
                <Link to={`/cases/${item.reference}`}>{item.reference}</Link>
              </td>
              <td>
                {
                  categories.find((x) => x.code === item.categoryCode)?.name[
                    locale
                  ]
                }
              </td>
              <td>{formatDate(item.submittedAt)}</td>
              <td>
                <Status status={item.status} />
              </td>
              <td>
                <Link
                  aria-label={`Open ${item.reference}`}
                  to={`/cases/${item.reference}`}
                >
                  ›
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
