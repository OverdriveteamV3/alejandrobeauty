import type { SalonBookingRecord, SalonContactRecord } from "@/lib/salon-crm/types";

type ClientRow = {
  id: string;
  name: string;
  email: string;
  phone: string;
  visits: number;
  lastService: string;
  source: string;
};

function buildClients(bookings: SalonBookingRecord[], contacts: SalonContactRecord[]): ClientRow[] {
  const map = new Map<string, ClientRow>();

  for (const booking of bookings) {
    const key = booking.customerEmail.toLowerCase();
    const existing = map.get(key);
    if (existing) {
      existing.visits += 1;
      existing.lastService = booking.serviceName;
      if (booking.source === "website") existing.source = "Live site";
    } else {
      map.set(key, {
        id: key,
        name: booking.customerName,
        email: booking.customerEmail,
        phone: booking.customerPhone,
        visits: 1,
        lastService: booking.serviceName,
        source: booking.source === "website" ? "Live site" : "Demo",
      });
    }
  }

  for (const contact of contacts) {
    const key = contact.email.toLowerCase();
    if (map.has(key)) continue;
    map.set(key, {
      id: key,
      name: contact.name,
      email: contact.email,
      phone: contact.phone,
      visits: 0,
      lastService: "—",
      source: contact.source === "website" ? "Contact form" : "Demo",
    });
  }

  return [...map.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export function SalonClientsBoard({
  bookings,
  contacts,
}: {
  bookings: SalonBookingRecord[];
  contacts: SalonContactRecord[];
}) {
  const clients = buildClients(bookings, contacts);

  return (
    <div className="salon-admin-panel">
      <table className="salon-admin-table">
        <thead>
          <tr>
            <th>Client</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Visits</th>
            <th>Last service</th>
            <th>Source</th>
          </tr>
        </thead>
        <tbody>
          {clients.map((row) => (
            <tr key={row.id}>
              <td>
                <span className="salon-admin-avatar">
                  {row.name
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((p) => p[0])
                    .join("")}
                </span>
                {row.name}
              </td>
              <td>{row.email}</td>
              <td>{row.phone}</td>
              <td>{row.visits}</td>
              <td>{row.lastService}</td>
              <td>{row.source}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}