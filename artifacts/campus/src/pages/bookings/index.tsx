import { AppShell } from "@/components/layout/shell";
import { 
  useGetBookings, 
  useUpdateBooking, 
  useDeleteBooking,
  getGetBookingsQueryKey,
  Booking
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { CheckCircle, XCircle, Trash2, Clock, CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

export default function BookingsPage() {
  const { data: bookings, isLoading } = useGetBookings();

  return (
    <AppShell>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Bookings</h1>
          <p className="text-muted-foreground mt-1">Manage facility reservations across campus.</p>
        </div>
      </div>

      <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center text-muted-foreground">Loading bookings...</div>
        ) : bookings?.length === 0 ? (
          <div className="text-center py-24">
            <CalendarDays className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-semibold">No bookings found</h3>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-muted/50 text-muted-foreground text-xs uppercase font-semibold">
                <tr>
                  <th className="px-6 py-4">Facility</th>
                  <th className="px-6 py-4">Requested By</th>
                  <th className="px-6 py-4">Date & Time</th>
                  <th className="px-6 py-4">Purpose</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {bookings?.map((booking) => (
                  <BookingRow key={booking.id} booking={booking} />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AppShell>
  );
}

function BookingRow({ booking }: { booking: Booking }) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { mutate: updateStatus } = useUpdateBooking({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetBookingsQueryKey() });
        toast({ title: "Booking status updated" });
      }
    }
  });

  const { mutate: deleteBooking } = useDeleteBooking({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetBookingsQueryKey() });
        toast({ title: "Booking deleted" });
      }
    }
  });

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'approved': return <span className="px-2.5 py-1 rounded-md bg-emerald-100 text-emerald-700 text-xs font-semibold">Approved</span>;
      case 'rejected': return <span className="px-2.5 py-1 rounded-md bg-destructive/10 text-destructive text-xs font-semibold">Rejected</span>;
      case 'cancelled': return <span className="px-2.5 py-1 rounded-md bg-muted text-muted-foreground text-xs font-semibold">Cancelled</span>;
      default: return <span className="px-2.5 py-1 rounded-md bg-amber-100 text-amber-700 text-xs font-semibold flex items-center gap-1 w-max"><Clock className="w-3 h-3"/> Pending</span>;
    }
  };

  return (
    <tr className="hover:bg-muted/30 transition-colors">
      <td className="px-6 py-4 font-medium text-foreground">{booking.facilityName}</td>
      <td className="px-6 py-4 text-muted-foreground">{booking.userName}</td>
      <td className="px-6 py-4 text-muted-foreground whitespace-nowrap">
        {format(new Date(booking.startTime), 'MMM d, yyyy')}<br/>
        {format(new Date(booking.startTime), 'h:mm a')} - {format(new Date(booking.endTime), 'h:mm a')}
      </td>
      <td className="px-6 py-4">
        <div className="font-medium text-foreground truncate max-w-[200px]">{booking.title}</div>
        <div className="text-xs text-muted-foreground truncate max-w-[200px]">{booking.purpose}</div>
      </td>
      <td className="px-6 py-4">
        {getStatusBadge(booking.status)}
      </td>
      <td className="px-6 py-4 text-right">
        <div className="flex items-center justify-end gap-2">
          {booking.status === 'pending' && (
            <>
              <Button 
                variant="outline" 
                size="sm" 
                className="h-8 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 border-emerald-200"
                onClick={() => updateStatus({ id: booking.id, data: { status: 'approved' } })}
              >
                <CheckCircle className="w-4 h-4 mr-1" /> Approve
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                className="h-8 text-destructive hover:text-destructive hover:bg-destructive/10 border-destructive/20"
                onClick={() => updateStatus({ id: booking.id, data: { status: 'rejected' } })}
              >
                <XCircle className="w-4 h-4 mr-1" /> Reject
              </Button>
            </>
          )}
          <Button 
            variant="ghost" 
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-destructive"
            onClick={() => { if(confirm('Delete this booking?')) deleteBooking({ id: booking.id }) }}
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </td>
    </tr>
  );
}
