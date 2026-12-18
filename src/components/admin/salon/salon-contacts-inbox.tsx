import type { SalonContactRecord } from "@/lib/salon-crm/types";

export function SalonContactsInbox({ contacts }: { contacts: SalonContactRecord[] }) {
  return (
    <div className="salon-admin-panel">
      {contacts.length === 0 ? (
        <p className="p-10 text-center text-sm text-muted-foreground">No contact messages yet.</p>
      ) : (
        <table className="salon-admin-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Message</th>
              <th>Received</th>
              <th>Source</th>
            </tr>
          </thead>
          <tbody>
            {contacts.map((row) => (
              <tr key={row.id} className={row.status === "new" ? "salon-admin-row--new" : undefined}>
                <td>{row.name}</td>
                <td>{row.email}</td>
                <td>{row.phone}</td>
                <td className="max-w-xs">{row.message}</td>
                <td>
                  {new Date(row.createdAt).toLocaleString("en-US", {
                    month: "short",
                    day: "numeric",
                    hour: "numeric",
                    minute: "2-digit",
                  })}
                </td>
                <td>{row.source === "website" ? "Live site" : "Demo"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}