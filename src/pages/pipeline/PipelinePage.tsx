import React, { useState, useMemo, useEffect } from 'react';
import {
  DndContext,
  useDroppable,
  PointerSensor,
  useSensor,
  useSensors,
  pointerWithin,
} from '@dnd-kit/core';
import type { DragEndEvent } from '@dnd-kit/core';
import { useDealsStore, type Deal } from '../../stores/dealsStore';
import { DealCard } from '../../components/pipeline/DealCard';
import { DealDrawer } from '../../components/pipeline/DealDrawer';
import { Button } from '../../components/ui/Button';
import { Search, Plus, Filter, KanbanSquare, Layers } from 'lucide-react';

const STAGES: Deal['stage'][] = [
  'Prospecting',
  'Qualification',
  'Proposal',
  'Negotiation',
  'Closed Won',
  'Closed Lost',
];

interface StageColumnProps {
  stage: Deal['stage'];
  deals: Deal[];
  onEditClick: (deal: Deal) => void;
}

const StageColumn: React.FC<StageColumnProps> = ({ stage, deals, onEditClick }) => {
  const { setNodeRef, isOver } = useDroppable({
    id: stage,
  });

  const totalValue = useMemo(() => {
    return deals.reduce((sum, d) => sum + d.value, 0);
  }, [deals]);

  const stageStyles: Record<Deal['stage'], { header: string; label: string }> = {
    'Prospecting': {
      header: 'border-l-stone-400 bg-stone-50/50 text-stone-700',
      label: 'bg-stone-100 text-stone-700',
    },
    'Qualification': {
      header: 'border-l-blue-400 bg-blue-50/30 text-blue-800',
      label: 'bg-blue-100 text-blue-800',
    },
    'Proposal': {
      header: 'border-l-orange-400 bg-orange-50/30 text-orange-800',
      label: 'bg-orange-100 text-orange-800',
    },
    'Negotiation': {
      header: 'border-l-amber-500 bg-amber-50/30 text-amber-900',
      label: 'bg-amber-100 text-amber-900',
    },
    'Closed Won': {
      header: 'border-l-green-500 bg-green-50/40 text-green-800',
      label: 'bg-green-100 text-green-800',
    },
    'Closed Lost': {
      header: 'border-l-red-400 bg-red-50/30 text-red-800',
      label: 'bg-red-100 text-red-800',
    },
  };

  const styleConfig = stageStyles[stage];

  return (
    <div
      ref={setNodeRef}
      className={`flex flex-col w-[310px] shrink-0 border-r border-stone-200 transition-all duration-200 ${
        isOver ? 'bg-orange-50/20 shadow-inner' : 'bg-stone-50/40'
      }`}
    >
      {/* Column Header */}
      <div className={`px-4 py-3 border-b border-stone-200 border-l-4 ${styleConfig.header} flex flex-col gap-1 select-none shrink-0`}>
        <div className="flex items-center justify-between">
          <span className="font-heading font-extrabold text-xs uppercase tracking-wider">
            {stage}
          </span>
          <span className="font-bold text-[10px] bg-white border border-stone-200 text-stone-600 px-2 py-0.5 rounded-full shadow-sm">
            {deals.length}
          </span>
        </div>
        <div className="text-[11px] text-stone-500 font-semibold mt-0.5 flex items-center gap-0.5">
          Total Value:{' '}
          <span className="text-stone-900 font-bold">
            ${totalValue.toLocaleString(undefined, { minimumFractionDigits: 0 })}
          </span>
        </div>
      </div>

      {/* Cards List */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-3.5 max-h-[calc(100vh-270px)] min-h-[450px]">
        {deals.map((deal) => (
          <DealCard key={deal.id} deal={deal} onEditClick={onEditClick} />
        ))}
        {deals.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 px-4 border-2 border-dashed border-stone-200 rounded-lg text-stone-400 select-none bg-white/40">
            <KanbanSquare className="w-8 h-8 text-stone-300 stroke-[1.5] mb-2" />
            <p className="text-xs font-semibold text-stone-500">Stage Empty</p>
            <p className="text-[10px] text-stone-400 mt-0.5">Drag opportunities here</p>
          </div>
        )}
      </div>
    </div>
  );
};

export const PipelinePage: React.FC = () => {
  const { deals, addDeal, updateDeal, deleteDeal, fetchDeals } = useDealsStore();

  useEffect(() => {
    fetchDeals();
  }, []);

  const [searchQuery, setSearchQuery] = useState('');
  const [ownerFilter, setOwnerFilter] = useState('ALL');
  const [valueFilter, setValueFilter] = useState('ALL');

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editingDeal, setEditingDeal] = useState<Deal | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    })
  );

  const filteredDeals = useMemo(() => {
    return deals.filter((deal) => {
      const matchesSearch =
        deal.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        deal.company.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesOwner = ownerFilter === 'ALL' || deal.owner === ownerFilter;

      let matchesValue = true;
      if (valueFilter === 'HIGH') {
        matchesValue = deal.value >= 100000;
      } else if (valueFilter === 'MID') {
        matchesValue = deal.value >= 40000 && deal.value < 100000;
      } else if (valueFilter === 'LOW') {
        matchesValue = deal.value < 40000;
      }

      return matchesSearch && matchesOwner && matchesValue;
    });
  }, [deals, searchQuery, ownerFilter, valueFilter]);

  const dealsByStage = useMemo(() => {
    const groups = {} as Record<Deal['stage'], Deal[]>;
    STAGES.forEach((stage) => {
      groups[stage] = [];
    });
    filteredDeals.forEach((deal) => {
      if (groups[deal.stage]) {
        groups[deal.stage].push(deal);
      }
    });
    return groups;
  }, [filteredDeals]);

  const overallSummary = useMemo(() => {
    const totalCount = filteredDeals.length;
    const totalValue = filteredDeals.reduce((sum, d) => sum + d.value, 0);
    return { totalCount, totalValue };
  }, [filteredDeals]);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;

    const dealId = active.id as string;
    const newStage = over.id as Deal['stage'];

    const deal = deals.find((d) => d.id === dealId);
    if (!deal) return;

    if (deal.stage !== newStage) {
      const updateFields: Partial<Deal> = { stage: newStage };
      if (newStage === 'Closed Won') {
        updateFields.probability = 100;
      } else if (newStage === 'Closed Lost') {
        updateFields.probability = 0;
      }
      updateDeal(dealId, updateFields);
    }
  };

  const handleOpenCreateDrawer = () => {
    setEditingDeal(null);
    setIsDrawerOpen(true);
  };

  const handleOpenEditDrawer = (deal: Deal) => {
    setEditingDeal(deal);
    setIsDrawerOpen(true);
  };

  const handleDrawerSubmit = (data: Omit<Deal, 'id' | 'createdAt'>) => {
    if (editingDeal) {
      updateDeal(editingDeal.id, data);
    } else {
      addDeal(data);
    }
    setIsDrawerOpen(false);
  };

  const handleDrawerDelete = (id: string) => {
    deleteDeal(id);
    setIsDrawerOpen(false);
  };

  return (
    <div className="space-y-5 text-left flex flex-col h-[calc(100vh-100px)]">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 select-none shrink-0">
        <div>
          <h2 className="text-2xl font-heading font-extrabold text-stone-950 tracking-tight flex items-center gap-2">
            <Layers className="w-6 h-6 text-orange-600" />
            Deal Pipeline
          </h2>
          <p className="text-sm text-stone-500">
            Manage your sales pipeline, track probability adjustments, and forecast active opportunities.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-4 bg-stone-100 border border-stone-200 rounded-btn px-4 py-2 text-xs font-semibold text-stone-600">
            <div className="border-r border-stone-200 pr-4">
              Active Deals: <span className="text-stone-900 font-bold">{overallSummary.totalCount}</span>
            </div>
            <div className="flex items-center gap-0.5">
              Pipeline Value:{' '}
              <span className="text-orange-600 font-extrabold font-heading">
                ${overallSummary.totalValue.toLocaleString(undefined, { minimumFractionDigits: 0 })}
              </span>
            </div>
          </div>
          <Button
            variant="primary"
            onClick={handleOpenCreateDrawer}
            leftIcon={<Plus className="w-4 h-4" />}
          >
            Add Deal
          </Button>
        </div>
      </div>

      {/* Filter Control Box */}
      <div className="bg-white border border-stone-200 rounded-card p-3.5 shadow-sm select-none shrink-0">
        <div className="flex items-center gap-2 mb-2.5 border-b border-stone-100 pb-1.5">
          <Filter className="w-4 h-4 text-orange-600" />
          <span className="text-xs font-bold text-stone-700 uppercase tracking-wide">
            Filter Deal View
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 items-end">
          <div className="flex flex-col gap-1">
            <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider">Search Opportunity</span>
            <div className="relative">
              <span className="absolute inset-y-0 left-3 flex items-center text-stone-400">
                <Search className="w-3.5 h-3.5" />
              </span>
              <input
                type="text"
                placeholder="Search deal name or company..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-stone-50 border border-stone-200 pl-9 pr-3 py-1.5 rounded-btn text-xs text-stone-900 placeholder-stone-400 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-colors"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider">Assigned Owner</span>
            <select
              value={ownerFilter}
              onChange={(e) => setOwnerFilter(e.target.value)}
              className="bg-stone-50 border border-stone-200 px-3 py-1.5 rounded-btn text-xs text-stone-800 focus:outline-none focus:border-orange-500 transition-colors w-full h-8"
            >
              <option value="ALL">All Owners</option>
              <option value="Jane Doe">Jane Doe</option>
              <option value="John Smith">John Smith</option>
              <option value="Sarah Connor">Sarah Connor</option>
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider">Value Bracket</span>
            <select
              value={valueFilter}
              onChange={(e) => setValueFilter(e.target.value)}
              className="bg-stone-50 border border-stone-200 px-3 py-1.5 rounded-btn text-xs text-stone-800 focus:outline-none focus:border-orange-500 transition-colors w-full h-8"
            >
              <option value="ALL">All Values</option>
              <option value="HIGH">Enterprise (&ge; $100,000)</option>
              <option value="MID">Mid-Market ($40,000 - $99,999)</option>
              <option value="LOW">SMB (&lt; $40,000)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Kanban Board */}
      <DndContext collisionDetection={pointerWithin} sensors={sensors} onDragEnd={handleDragEnd}>
        <div className="flex-1 overflow-x-auto border border-stone-200 rounded-card bg-white shadow-sm flex min-h-[480px]">
          {STAGES.map((stage) => (
            <StageColumn
              key={stage}
              stage={stage}
              deals={dealsByStage[stage]}
              onEditClick={handleOpenEditDrawer}
            />
          ))}
        </div>
      </DndContext>

      {/* Drawer */}
      <DealDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        deal={editingDeal}
        onSubmit={handleDrawerSubmit}
        onDelete={handleDrawerDelete}
      />
    </div>
  );
};

export default PipelinePage;