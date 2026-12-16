export type Room = {
  id: number;
  room_number: string;
  room_type: string;
  price_per_night: number;
  status: string;
  description: string;
  image_url: string;
};
export type Service = {
  id: number;
  name: string;
  description: string | null;
  price: number;
  status: string;
};

export type CreatedReservation = {
  id: number;
  status: string;
  total_amount: number;
};
export type Payment = {
  id: number;
  amount: number;
  payment_method: string;
  status: string;
  transaction_id: string | null;
  created_at: string | null;
};

export type ReservationService = {
  id: number;
  name: string;
  quantity: number;
  price: number;
};

export type Reservation = {
  id: number;
  check_in: string;
  check_out: string;
  status: string;
  total_amount: number;
  amount_paid: number;
  balance: number;
  can_cancel: boolean;
  room: Room;
  user?: { id: number; name: string; email: string }; // only present for admins
  payments: Payment[];
  services: ReservationService[];
};