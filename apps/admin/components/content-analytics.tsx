import type { Store } from "@/lib/data";
export default function ContentAnalytics({
  data,
  live,
}: {
  data: Store;
  live: boolean;
}) {
  const events = data.content_events || [],
    progress = data.course_progress || [];
  return (
    <section className="card content-analytics">
      <div className="card-heading">
        <div>
          <h2>Learning & content engagement</h2>
          <p>
            {live
              ? "Recorded activity • all time"
              : "Sample course progress • demo data"}
          </p>
        </div>
      </div>
      <div className="stats">
        {[
          [
            "Video opens",
            events.filter((e) => e.content_type === "video").length,
          ],
          [
            "Brochure opens",
            events.filter((e) => e.content_type === "brochure").length,
          ],
          ["Learners engaged", new Set(progress.map((p) => p.user_id)).size],
          [
            "Workshop check-ins",
            (data.registrations || []).filter((r) => r.checked_in_at).length,
          ],
        ].map(([label, count]) => (
          <article className="stat" key={String(label)}>
            <div>{label}</div>
            <strong>{count}</strong>
          </article>
        ))}
      </div>
      <p className="footnote">
        Opens count at most once per member, resource, and UTC day. They do not
        measure finished playback or completed downloads.
      </p>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Resource</th>
              <th>Type</th>
              <th>Activity</th>
              <th>Completion</th>
            </tr>
          </thead>
          <tbody>
            {["videos", "brochures", "courses"].flatMap((type) =>
              (data[type] || []).map((row) => {
                const learners = progress.filter((p) => p.course_id === row.id);
                const completed = learners.filter((p) => p.completed_at).length;
                const opens = events.filter(
                  (e) =>
                    e.content_id === row.id &&
                    e.content_type ===
                      (type === "videos" ? "video" : "brochure"),
                ).length;
                return (
                  <tr key={`${type}-${row.id}`}>
                    <td>{String(row.title)}</td>
                    <td>
                      {type === "courses"
                        ? "Course"
                        : type === "videos"
                          ? "Video"
                          : "Brochure"}
                    </td>
                    <td>
                      {type === "courses"
                        ? `${learners.length} learners`
                        : `${opens} opens`}
                    </td>
                    <td>
                      {type === "courses"
                        ? `${completed} completed (${learners.length ? Math.round((completed / learners.length) * 100) : 0}%)`
                        : "—"}
                    </td>
                  </tr>
                );
              }),
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
