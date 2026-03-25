import { useState } from "react";
import { AppShell } from "@/components/layout/shell";
import { 
  useGetAnnouncements, 
  useCreateAnnouncement, 
  useDeleteAnnouncement,
  getGetAnnouncementsQueryKey,
  Announcement,
  CreateAnnouncementRequestPriority,
  CreateAnnouncementRequestTargetAudience
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { Plus, BellRing, Trash2, Megaphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

export default function AnnouncementsPage() {
  const { data: announcements, isLoading } = useGetAnnouncements();
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <AppShell>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Announcements</h1>
          <p className="text-muted-foreground mt-1">Broadcast important information to the campus.</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)} className="rounded-xl shadow-md">
          <Plus className="w-4 h-4 mr-2" />
          New Announcement
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1,2,3].map(i => <div key={i} className="h-32 bg-muted animate-pulse rounded-2xl"></div>)}
        </div>
      ) : announcements?.length === 0 ? (
        <div className="text-center py-24 bg-card rounded-3xl border border-border border-dashed">
          <Megaphone className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
          <h3 className="text-lg font-semibold">No active announcements</h3>
        </div>
      ) : (
        <div className="space-y-4">
          {announcements?.map((a) => (
            <AnnouncementItem key={a.id} announcement={a} />
          ))}
        </div>
      )}

      <AnnouncementModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </AppShell>
  );
}

function AnnouncementItem({ announcement }: { announcement: Announcement }) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { mutate: deleteAnnouncement } = useDeleteAnnouncement({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetAnnouncementsQueryKey() });
        toast({ title: "Announcement removed" });
      }
    }
  });

  const getPriorityColor = (p: string) => {
    if(p === 'urgent') return 'bg-red-500 text-white';
    if(p === 'high') return 'bg-orange-500 text-white';
    if(p === 'medium') return 'bg-blue-500 text-white';
    return 'bg-slate-500 text-white';
  };

  return (
    <div className="bg-card rounded-2xl border border-border p-6 shadow-sm flex gap-6 items-start group transition-all hover:shadow-md">
      <div className={`p-3 rounded-2xl shrink-0 ${getPriorityColor(announcement.priority)} shadow-inner`}>
        <BellRing className="w-6 h-6" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex justify-between items-start gap-4">
          <div>
            <h3 className="text-xl font-bold font-display text-foreground">{announcement.title}</h3>
            <p className="text-sm text-muted-foreground mt-1">
              To: <span className="font-medium capitalize">{announcement.targetAudience}</span> • Posted {format(new Date(announcement.createdAt), 'MMM d, yyyy')} by {announcement.author}
            </p>
          </div>
          <Button 
            variant="ghost" 
            size="icon"
            className="text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
            onClick={() => { if(confirm('Remove announcement?')) deleteAnnouncement({ id: announcement.id }) }}
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
        <p className="mt-4 text-foreground whitespace-pre-wrap">{announcement.content}</p>
      </div>
    </div>
  );
}

function AnnouncementModal({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { mutate: create, isPending } = useCreateAnnouncement({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetAnnouncementsQueryKey() });
        toast({ title: "Announcement posted" });
        onClose();
      }
    }
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const data = {
      title: formData.get("title") as string,
      content: formData.get("content") as string,
      priority: formData.get("priority") as CreateAnnouncementRequestPriority,
      author: formData.get("author") as string,
      targetAudience: formData.get("targetAudience") as CreateAnnouncementRequestTargetAudience,
    };

    create({ data });
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-display">New Announcement</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="title">Headline</Label>
            <Input id="title" name="title" required />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="priority">Priority</Label>
              <Select name="priority" defaultValue="medium" required>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="targetAudience">Audience</Label>
              <Select name="targetAudience" defaultValue="all" required>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Everyone</SelectItem>
                  <SelectItem value="students">Students</SelectItem>
                  <SelectItem value="faculty">Faculty</SelectItem>
                  <SelectItem value="staff">Staff</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="author">Author / Sender</Label>
            <Input id="author" name="author" required placeholder="e.g. Dean's Office" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="content">Message</Label>
            <Textarea id="content" name="content" required rows={5} />
          </div>

          <DialogFooter className="pt-4">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={isPending}>{isPending ? 'Posting...' : 'Post Announcement'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
