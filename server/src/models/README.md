# Data model relationships
- Organization 1 → many Events (`Event.organizationId`)
- Event 1 → many TicketCategories (embedded in `Event.ticketCategories`)
- Event 1 → many Registrations (`Registration.eventId`)
- Registration stores a ticket snapshot and dynamic participant answers.

Embedding ticket categories and landing-page sections keeps event setup atomic and avoids unnecessary joins for the public event page. Registrations remain separate because they grow independently and need search/export.
