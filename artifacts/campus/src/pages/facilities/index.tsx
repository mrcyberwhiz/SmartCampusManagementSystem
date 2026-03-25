import { useState } from "react";
import { AppShell } from "@/components/layout/shell";
import { 
  useGetFacilities, 
  useCreateFacility, 
  useUpdateFacility, 
  useDeleteFacility,
  getGetFacilitiesQueryKey,
  Facility,
  CreateFacilityRequestType,
  CreateFacilityRequestStatus
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Plus, Edit2, Trash2, Building2, MapPin, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

export default function FacilitiesPage() {
  const { data: facilities, isLoading } = useGetFacilities();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFacility, setEditingFacility] = useState<Facility | null>(null);

  const handleOpenCreate = () => {
    setEditingFacility(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (f: Facility) => {
    setEditingFacility(f);
    setIsModalOpen(true);
  };

  return (
    <AppShell>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Facilities</h1>
          <p className="text-muted-foreground mt-1">Manage campus buildings, rooms, and spaces.</p>
        </div>
        <Button onClick={handleOpenCreate} className="rounded-xl shadow-md">
          <Plus className="w-4 h-4 mr-2" />
          Add Facility
        </Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {[1,2,3,4,5,6].map(i => (
            <div key={i} className="h-48 bg-muted animate-pulse rounded-2xl"></div>
          ))}
        </div>
      ) : facilities?.length === 0 ? (
        <div className="text-center py-24 bg-card rounded-3xl border border-border border-dashed">
          <Building2 className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
          <h3 className="text-lg font-semibold">No facilities found</h3>
          <p className="text-muted-foreground mt-1 mb-4">Get started by adding your first campus space.</p>
          <Button onClick={handleOpenCreate} variant="outline">Add Facility</Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {facilities?.map((f) => (
            <FacilityCard 
              key={f.id} 
              facility={f} 
              onEdit={() => handleOpenEdit(f)} 
            />
          ))}
        </div>
      )}

      <FacilityModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        facility={editingFacility} 
      />
    </AppShell>
  );
}

function FacilityCard({ facility, onEdit }: { facility: Facility; onEdit: () => void }) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { mutate: deleteFacility } = useDeleteFacility({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetFacilitiesQueryKey() });
        toast({ title: "Facility deleted" });
      }
    }
  });

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'available': return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30';
      case 'occupied': return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30';
      case 'maintenance': return 'bg-amber-100 text-amber-700 dark:bg-amber-900/30';
      case 'closed': return 'bg-destructive/10 text-destructive';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <div className="bg-card rounded-2xl border border-border shadow-sm hover:shadow-lg transition-all duration-300 p-6 group">
      <div className="flex justify-between items-start mb-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${getStatusColor(facility.status)}`}>
              {facility.status}
            </span>
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider bg-muted px-2 py-1 rounded-md">
              {facility.type}
            </span>
          </div>
          <h3 className="text-xl font-bold font-display leading-tight">{facility.name}</h3>
        </div>
        <div className="flex opacity-0 group-hover:opacity-100 transition-opacity gap-1">
          <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary" onClick={onEdit}>
            <Edit2 className="w-4 h-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8 text-muted-foreground hover:text-destructive"
            onClick={() => { if(confirm('Are you sure?')) deleteFacility({ id: facility.id }) }}
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>
      
      <div className="space-y-3 mb-4">
        <div className="flex items-center text-sm text-muted-foreground">
          <MapPin className="w-4 h-4 mr-2 flex-shrink-0" />
          {facility.building}, Floor {facility.floor}
        </div>
        <div className="flex items-center text-sm text-muted-foreground">
          <Users className="w-4 h-4 mr-2 flex-shrink-0" />
          Capacity: {facility.capacity} people
        </div>
      </div>

      {facility.amenities && facility.amenities.length > 0 && (
        <div className="pt-4 border-t border-border/50">
          <div className="flex flex-wrap gap-1.5">
            {facility.amenities.map(am => (
              <span key={am} className="text-xs px-2 py-1 bg-secondary/50 text-secondary-foreground rounded-md">
                {am}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function FacilityModal({ isOpen, onClose, facility }: { isOpen: boolean, onClose: () => void, facility: Facility | null }) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { mutate: create, isPending: isCreating } = useCreateFacility({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetFacilitiesQueryKey() });
        toast({ title: "Facility created successfully" });
        onClose();
      }
    }
  });

  const { mutate: update, isPending: isUpdating } = useUpdateFacility({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetFacilitiesQueryKey() });
        toast({ title: "Facility updated successfully" });
        onClose();
      }
    }
  });

  const isPending = isCreating || isUpdating;

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const data = {
      name: formData.get("name") as string,
      type: formData.get("type") as CreateFacilityRequestType,
      building: formData.get("building") as string,
      floor: parseInt(formData.get("floor") as string, 10),
      capacity: parseInt(formData.get("capacity") as string, 10),
      status: formData.get("status") as CreateFacilityRequestStatus,
      amenities: (formData.get("amenities") as string).split(",").map(s => s.trim()).filter(Boolean),
      description: formData.get("description") as string || null,
    };

    if (facility) {
      update({ id: facility.id, data });
    } else {
      create({ data });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[600px] rounded-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-display">{facility ? 'Edit Facility' : 'Add New Facility'}</DialogTitle>
          <DialogDescription>
            {facility ? 'Update the details for this space.' : 'Enter details to register a new space on campus.'}
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Facility Name</Label>
              <Input id="name" name="name" defaultValue={facility?.name} required placeholder="e.g. Room 101" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="type">Type</Label>
              <Select name="type" defaultValue={facility?.type || "classroom"} required>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="classroom">Classroom</SelectItem>
                  <SelectItem value="lab">Laboratory</SelectItem>
                  <SelectItem value="auditorium">Auditorium</SelectItem>
                  <SelectItem value="library">Library</SelectItem>
                  <SelectItem value="office">Office</SelectItem>
                  <SelectItem value="sports">Sports</SelectItem>
                  <SelectItem value="cafeteria">Cafeteria</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="building">Building</Label>
              <Input id="building" name="building" defaultValue={facility?.building} required placeholder="e.g. Science Block" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="floor">Floor</Label>
              <Input id="floor" name="floor" type="number" defaultValue={facility?.floor} required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="capacity">Capacity (People)</Label>
              <Input id="capacity" name="capacity" type="number" defaultValue={facility?.capacity} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select name="status" defaultValue={facility?.status || "available"} required>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="available">Available</SelectItem>
                  <SelectItem value="occupied">Occupied</SelectItem>
                  <SelectItem value="maintenance">Maintenance</SelectItem>
                  <SelectItem value="closed">Closed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="amenities">Amenities (comma separated)</Label>
            <Input id="amenities" name="amenities" defaultValue={facility?.amenities?.join(", ")} placeholder="Projector, Whiteboard, WiFi" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description (Optional)</Label>
            <Input id="description" name="description" defaultValue={facility?.description || ""} />
          </div>

          <DialogFooter className="pt-4">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? 'Saving...' : facility ? 'Save Changes' : 'Add Facility'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
