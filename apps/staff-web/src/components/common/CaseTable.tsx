import { Link } from "react-router-dom";
import { WaterCase } from "@hawassa/demo-data";
import { categoryNameFor, formatDate } from "@/utils/format";
import { Status } from "./Status";

export function CaseTable({
  cases,
  basePath = "/csh/cases",
}: {
  cases: WaterCase[];
  basePath?: string;
}) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Reference</th>
            <th>Category</th>
            <th>Property</th>
            <th>Submitted</th>
            <th>Status</th>
            <th>Owner</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {cases.map((item) => (
            <tr key={item.id}>
              <td>
                <Link to={`${basePath}/${item.reference}`}>{item.reference}</Link>
                {item.overdue && <em>Overdue</em>}
              </td>
              <td>{categoryNameFor(item.categoryCode)}</td>
              <td>{item.propertyLabel}</td>
              <td>{formatDate(item.submittedAt)}</td>
              <td>
                <Status status={item.status} />
              </td>
              <td>{item.assignedTo ?? "Unassigned"}</td>
              <td>
                <Link to={`${basePath}/${item.reference}`}>Open</Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
