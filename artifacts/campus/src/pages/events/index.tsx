import { useState } from "react";
import { AppShell } from "@/components/layout/shell";
import { 
  useGetEvents, 
  useCreateEvent, 
  useDeleteEvent,
  getGetEventsQueryKey,
  Event,
  CreateEventRequestCategory,
  CreateEventRequestStatus
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { Plus, Calendar, MapPin, Clock, Trash2, PartyPopper } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

export default function EventsPage() {
  const { data: events, isLoading } = useGetEvents();
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <AppShell>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Campus Events</h1>
          <p className="text-muted-foreground mt-1">Discover and manage what's happening.</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)} className="rounded-xl shadow-md">
          <Plus className="w-4 h-4 mr-2" />
          Create Event
        </Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[1,2,3,4].map(i => <div key={i} className="h-64 bg-muted animate-pulse rounded-2xl"></div>)}
        </div>
      ) : events?.length === 0 ? (
        <div className="text-center py-24 bg-card rounded-3xl border border-border border-dashed">
          <PartyPopper className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
          <h3 className="text-lg font-semibold">No events scheduled</h3>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {events?.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      )}

      <EventModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </AppShell>
  );
}

function EventCard({ event }: { event: Event }) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { mutate: deleteEvent } = useDeleteEvent({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetEventsQueryKey() });
        toast({ title: "Event deleted" });
      }
    }
  });

  return (
    <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-sm flex flex-col group">
      <div className="p-6 flex-1">
        <div className="flex justify-between items-start mb-4">
          <span className="px-3 py-1 rounded-md bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider">
            {event.category}
          </span>
          <span className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize
            ${event.status === 'upcoming' ? 'bg-amber-100 text-amber-800' : 
              event.status === 'ongoing' ? 'bg-emerald-100 text-emerald-800' : 'bg-muted text-muted-foreground'}`}>
            {event.status}
          </span>
        </div>
        
        <h3 className="text-2xl font-bold font-display mb-2">{event.title}</h3>
        <p className="text-muted-foreground text-sm line-clamp-2 mb-6">{event.description}</p>
        
        <div className="space-y-2 mt-auto">
          <div className="flex items-center text-sm font-medium text-foreground">
            <Calendar className="w-4 h-4 mr-3 text-muted-foreground" />
            {format(new Date(event.startTime), 'EEEE, MMMM d, yyyy')}
          </div>
          <div className="flex items-center text-sm text-muted-foreground">
            <Clock className="w-4 h-4 mr-3" />
            {format(new Date(event.startTime), 'h:mm a')} - {format(new Date(event.endTime), 'h:mm a')}
          </div>
          <div className="flex items-center text-sm text-muted-foreground">
            <MapPin className="w-4 h-4 mr-3" />
            {event.location}
          </div>
        </div>
      </div>
      <div className="bg-muted/30 px-6 py-3 border-t border-border flex justify-between items-center">
        <span className="text-xs font-medium text-muted-foreground">By {event.organizer}</span>
        <Button 
          variant="ghost" 
          size="sm" 
          className="text-destructive hover:text-destructive hover:bg-destructive/10 opacity-0 group-hover:opacity-100 transition-opacity"
          onClick={() => { if(confirm('Delete event?')) deleteEvent({ id: event.id }) }}
        >
          <Trash2 className="w-4 h-4 mr-2" /> Delete
        </Button>
      </div>
    </div>
  );
}

function EventModal({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { mutate: create, isPending } = useCreateEvent({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetEventsQueryKey() });
        toast({ title: "Event created successfully" });
        onClose();
      }
    }
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    // Ensure date format is correct for API (usually ISO string)
    const startStr = formData.get("startTime") as string;
    const endStr = formData.get("endTime") as string;
    
    const data = {
      title: formData.get("title") as string,
      description: formData.get("description") as string,
      category: formData.get("category") as CreateEventRequestCategory,
      location: formData.get("location") as string,
      startTime: new Date(startStr).toISOString(),
      endTime: new Date(endStr).toISOString(),
      organizer: formData.get("organizer") as string,
      maxAttendees: formData.get("maxAttendees") ? parseInt(formData.get("maxAttendees") as string, 10) : null,
      status: formData.get("status") as CreateEventRequestStatus,
    };

    create({ data });
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-display">Create Event</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="title">Event Title</Label>
            <Input id="title" name="title" required />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Select name="category" defaultValue="academic" required>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="academic">Academic</SelectItem>
                  <SelectItem value="sports">Sports</SelectItem>
                  <SelectItem value="cultural">Cultural</SelectItem>
                  <SelectItem value="social">Social</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select name="status" defaultValue="upcoming" required>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="upcoming">Upcoming</SelectItem>
                  <SelectItem value="ongoing">Ongoing</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="startTime">Start Time</Label>
              <Input id="startTime" name="startTime" type="datetime-local" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="endTime">End Time</Label>
              <Input id="endTime" name="endTime" type="datetime-local" required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="location">Location</Label>
              <Input id="location" name="location" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="organizer">Organizer</Label>
              <Input id="organizer" name="organizer" required />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" name="description" required rows={3} />
          </div>

          <DialogFooter className="pt-4">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={isPending}>{isPending ? 'Creating...' : 'Create Event'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
