import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { ArrowLeft, Search, Filter, Eye, Edit, Mail, Phone, Building2, DollarSign, Calendar, CheckCircle } from 'lucide-react';
import axios from 'axios';

const API_URL = process.env.REACT_APP_BACKEND_URL + '/api';

const STATUS_COLORS = {
  new: 'bg-blue-100 text-blue-800',
  contacted: 'bg-yellow-100 text-yellow-800',
  qualified: 'bg-purple-100 text-purple-800',
  proposal_sent: 'bg-orange-100 text-orange-800',
  closed_won: 'bg-green-100 text-green-800',
  closed_lost: 'bg-red-100 text-red-800'
};

export default function SalesDashboardPage() {
  const [contacts, setContacts] = useState([]);
  const [filteredContacts, setFilteredContacts] = useState([]);
  const [selectedContact, setSelectedContact] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [notes, setNotes] = useState('');
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    fetchContacts();
  }, []);

  useEffect(() => {
    filterContacts();
  }, [contacts, searchTerm, statusFilter]);

  const fetchContacts = async () => {
    try {
      const response = await axios.get(`${API_URL}/sales/contacts`, {
        headers: { Authorization: 'Bearer sales_demo_token' }
      });
      setContacts(response.data.contacts || []);
    } catch (error) {
      toast.error('Failed to load contacts');
    } finally {
      setLoading(false);
    }
  };

  const filterContacts = () => {
    let filtered = [...contacts];
    
    if (searchTerm) {
      filtered = filtered.filter(c => 
        c.company_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.contact_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.email?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (statusFilter !== 'all') {
      filtered = filtered.filter(c => c.status === statusFilter);
    }
    
    filtered.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    setFilteredContacts(filtered);
  };

  const updateContactStatus = async (contactId, newStatus) => {
    setUpdating(true);
    try {
      await axios.put(
        `${API_URL}/sales/contacts/${contactId}/status`,
        { status: newStatus },
        { headers: { Authorization: 'Bearer sales_demo_token' } }
      );
      toast.success('Status updated');
      fetchContacts();
      if (selectedContact?.id === contactId) {
        setSelectedContact({...selectedContact, status: newStatus});
      }
    } catch (error) {
      toast.error('Failed to update status');
    } finally {
      setUpdating(false);
    }
  };

  const addNote = async (contactId) => {
    if (!notes.trim()) return;
    
    setUpdating(true);
    try {
      await axios.post(
        `${API_URL}/sales/contacts/${contactId}/notes`,
        { note: notes },
        { headers: { Authorization: 'Bearer sales_demo_token' } }
      );
      toast.success('Note added');
      setNotes('');
      fetchContacts();
    } catch (error) {
      toast.error('Failed to add note');
    } finally {
      setUpdating(false);
    }
  };

  const sendEmail = (contact) => {
    window.location.href = `mailto:${contact.email}?subject=LaunchFast AI Enterprise Inquiry&body=Hi ${contact.contact_name},%0D%0A%0D%0AThank you for your interest in LaunchFast AI...`;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link to="/">
                <Button variant="ghost" className="rounded-full">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Home
                </Button>
              </Link>
              <div>
                <h1 className="text-xl font-heading font-bold text-primary">Sales Dashboard</h1>
                <p className="text-sm text-slate-600">{contacts.length} total contacts</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          {[
            { label: 'New Leads', count: contacts.filter(c => c.status === 'new').length, color: 'text-blue-600' },
            { label: 'Qualified', count: contacts.filter(c => c.status === 'qualified').length, color: 'text-purple-600' },
            { label: 'Proposals Sent', count: contacts.filter(c => c.status === 'proposal_sent').length, color: 'text-orange-600' },
            { label: 'Closed Won', count: contacts.filter(c => c.status === 'closed_won').length, color: 'text-green-600' }
          ].map((stat, idx) => (
            <Card key={idx} className="p-6">
              <p className="text-sm text-slate-600 mb-1">{stat.label}</p>
              <p className={`text-3xl font-bold ${stat.color}`}>{stat.count}</p>
            </Card>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Contacts List */}
          <div className="lg:col-span-2">
            <Card className="p-6">
              <div className="flex gap-4 mb-6">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input
                    placeholder="Search contacts..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-40">
                    <Filter className="w-4 h-4 mr-2" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="new">New</SelectItem>
                    <SelectItem value="contacted">Contacted</SelectItem>
                    <SelectItem value="qualified">Qualified</SelectItem>
                    <SelectItem value="proposal_sent">Proposal Sent</SelectItem>
                    <SelectItem value="closed_won">Closed Won</SelectItem>
                    <SelectItem value="closed_lost">Closed Lost</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-3">
                {filteredContacts.map((contact) => (
                  <div
                    key={contact.id}
                    className={`p-4 border rounded-lg cursor-pointer transition-all ${
                      selectedContact?.id === contact.id
                        ? 'border-accent bg-accent/5'
                        : 'border-slate-200 hover:border-accent/50 hover:bg-slate-50'
                    }`}
                    onClick={() => setSelectedContact(contact)}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="font-semibold text-primary">{contact.company_name}</h3>
                        <p className="text-sm text-slate-600">{contact.contact_name}</p>
                      </div>
                      <Badge className={STATUS_COLORS[contact.status]}>
                        {contact.status.replace('_', ' ')}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-slate-500">
                      <span>{contact.industry}</span>
                      <span>•</span>
                      <span>{contact.company_size}</span>
                      <span>•</span>
                      <span>{new Date(contact.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}

                {filteredContacts.length === 0 && (
                  <div className="text-center py-12 text-slate-500">
                    No contacts found
                  </div>
                )}
              </div>
            </Card>
          </div>

          {/* Contact Details */}
          <div className="lg:col-span-1">
            {selectedContact ? (
              <Card className="p-6">
                <Tabs defaultValue="details">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="details">Details</TabsTrigger>
                    <TabsTrigger value="notes">Notes</TabsTrigger>
                  </TabsList>

                  <TabsContent value="details" className="space-y-4 mt-4">
                    <div>
                      <Label className="text-xs text-slate-600">Status</Label>
                      <Select 
                        value={selectedContact.status} 
                        onValueChange={(val) => updateContactStatus(selectedContact.id, val)}
                        disabled={updating}
                      >
                        <SelectTrigger className="mt-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="new">New</SelectItem>
                          <SelectItem value="contacted">Contacted</SelectItem>
                          <SelectItem value="qualified">Qualified</SelectItem>
                          <SelectItem value="proposal_sent">Proposal Sent</SelectItem>
                          <SelectItem value="closed_won">Closed Won</SelectItem>
                          <SelectItem value="closed_lost">Closed Lost</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label className="text-xs text-slate-600">Contact</Label>
                      <div className="mt-2 space-y-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="w-full justify-start"
                          onClick={() => sendEmail(selectedContact)}
                        >
                          <Mail className="w-4 h-4 mr-2" />
                          {selectedContact.email}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="w-full justify-start"
                          onClick={() => window.open(`tel:${selectedContact.phone}`)}
                        >
                          <Phone className="w-4 h-4 mr-2" />
                          {selectedContact.phone}
                        </Button>
                      </div>
                    </div>

                    <div>
                      <Label className="text-xs text-slate-600">Company Info</Label>
                      <div className="mt-2 space-y-2 text-sm">
                        <p><strong>Industry:</strong> {selectedContact.industry}</p>
                        <p><strong>Size:</strong> {selectedContact.company_size}</p>
                        <p><strong>Revenue:</strong> {selectedContact.annual_revenue}</p>
                        <p><strong>Budget:</strong> {selectedContact.budget_range}</p>
                        <p><strong>Timeline:</strong> {selectedContact.timeline}</p>
                      </div>
                    </div>

                    <div>
                      <Label className="text-xs text-slate-600">Requirements</Label>
                      <div className="mt-2 space-y-2 text-sm">
                        <p><strong>Agents Needed:</strong> {selectedContact.num_agents_needed}</p>
                        <p><strong>Use Cases:</strong></p>
                        <ul className="list-disc list-inside text-xs">
                          {selectedContact.primary_use_cases?.map((uc, idx) => (
                            <li key={idx}>{uc}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div>
                      <Label className="text-xs text-slate-600">Pain Points</Label>
                      <p className="mt-1 text-sm text-slate-600">{selectedContact.current_pain_points}</p>
                    </div>

                    <div>
                      <Label className="text-xs text-slate-600">Compliance Needs</Label>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {selectedContact.compliance_needs?.map((c, idx) => (
                          <Badge key={idx} variant="outline">{c}</Badge>
                        ))}
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="notes" className="space-y-4 mt-4">
                    <div>
                      <Textarea
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Add a note..."
                        className="min-h-24"
                      />
                      <Button
                        onClick={() => addNote(selectedContact.id)}
                        disabled={updating || !notes.trim()}
                        className="mt-2 w-full"
                      >
                        Add Note
                      </Button>
                    </div>

                    <div className="space-y-2">
                      {selectedContact.notes?.map((note, idx) => (
                        <div key={idx} className="p-3 bg-slate-50 rounded-lg text-sm">
                          <p className="text-slate-700">{note.text}</p>
                          <p className="text-xs text-slate-500 mt-1">
                            {new Date(note.created_at).toLocaleString()}
                          </p>
                        </div>
                      ))}
                    </div>
                  </TabsContent>
                </Tabs>
              </Card>
            ) : (
              <Card className="p-12 text-center">
                <Eye className="w-12 h-12 mx-auto mb-4 text-slate-300" />
                <p className="text-slate-600">Select a contact to view details</p>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}