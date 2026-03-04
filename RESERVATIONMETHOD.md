4. Reservation Logic

4.1 Booking Flow
	1.	User selects main menu
	2.	User selects date/time for main service
	3.	User selects date/time for partner service
	4.	System creates:
	•	Reservation A (paid)
	•	Reservation B (¥0)
	5.	Reservations are linked bidirectionally

⸻

4.2 Constraints
	•	A main menu cannot be published without a partner menu
	•	A partner menu must belong to a different salon
	•	A user cannot skip partner booking
	•	Cancellation rules may be independent
	•	Partner reservation price is always 0

⸻

5. Role-Based Access

Customer
	•	Search salons
	•	Book services
	•	Cancel own reservations
	•	View linked reservations
