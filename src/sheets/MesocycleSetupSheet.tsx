import { useEffect, useState } from 'react';
import { BottomSheet } from '../components/BottomSheet';
import { Button } from '../components/Button';
import { NumberField } from '../components/NumberField';
import { SegmentedControl } from '../components/SegmentedControl';
import { TextField } from '../components/TextField';
import type { MesocycleInput } from '../db/types';
import { useDomainStore } from '../store/domainStore';
import { useUiStore } from '../store/uiStore';

type MesocycleSetupSheetProps = { visible: boolean };

const RIR_SCHEDULE_OPTIONS: { label: string; value: MesocycleInput['rir_schedule'] }[] = [
  { label: 'Hypertrophy', value: 'hypertrophy' },
  { label: 'Strength', value: 'strength' },
];

const DEFAULT_TOTAL_WEEKS = 4;
const DEFAULT_DELOAD_WEEK = 4;

// Create-vs-edit is decided by whether a mesocycle already exists: creating
// a brand-new one clears stale mesocycle_day_programs (enforced in
// mesocycleRepository.createMesocycle, Plan.md §2); editing preserves them.
export function MesocycleSetupSheet({ visible }: MesocycleSetupSheetProps) {
  const mesocycle = useDomainStore((state) => state.mesocycle);
  const createMesocycle = useDomainStore((state) => state.createMesocycle);
  const updateMesocycle = useDomainStore((state) => state.updateMesocycle);
  const setOpenSheet = useUiStore((state) => state.setOpenSheet);

  const [name, setName] = useState('');
  const [goal, setGoal] = useState('');
  const [totalWeeks, setTotalWeeks] = useState<number | null>(DEFAULT_TOTAL_WEEKS);
  const [deloadWeek, setDeloadWeek] = useState<number | null>(DEFAULT_DELOAD_WEEK);
  const [rirSchedule, setRirSchedule] = useState<MesocycleInput['rir_schedule']>('hypertrophy');

  // Resets the local draft from the current mesocycle (or defaults, for a
  // brand-new one) each time the sheet opens (Plan.md §9).
  useEffect(() => {
    if (!visible) {
      return;
    }
    setName(mesocycle?.name ?? '');
    setGoal(mesocycle?.goal ?? '');
    setTotalWeeks(mesocycle?.total_weeks ?? DEFAULT_TOTAL_WEEKS);
    setDeloadWeek(mesocycle?.deload_week ?? DEFAULT_DELOAD_WEEK);
    setRirSchedule(mesocycle?.rir_schedule ?? 'hypertrophy');
  }, [visible, mesocycle]);

  const handleClose = () => setOpenSheet(null);

  const handleSave = async () => {
    const input: MesocycleInput = {
      name: name.trim() || 'Untitled Mesocycle',
      goal,
      total_weeks: totalWeeks ?? DEFAULT_TOTAL_WEEKS,
      deload_week: deloadWeek ?? DEFAULT_DELOAD_WEEK,
      rir_schedule: rirSchedule,
    };
    if (mesocycle) {
      await updateMesocycle(input);
    } else {
      await createMesocycle(input);
    }
    handleClose();
  };

  return (
    <BottomSheet visible={visible} onClose={handleClose} title={mesocycle ? 'Edit Mesocycle' : 'New Mesocycle'}>
      <TextField label="Name" value={name} onChangeText={setName} placeholder="Hypertrophy Block" />
      <TextField label="Goal" value={goal} onChangeText={setGoal} placeholder="Grow" />
      <NumberField label="Total weeks" value={totalWeeks} onChangeValue={setTotalWeeks} />
      <NumberField label="Deload week" value={deloadWeek} onChangeValue={setDeloadWeek} />
      <SegmentedControl options={RIR_SCHEDULE_OPTIONS} value={rirSchedule} onChange={setRirSchedule} />
      <Button label="Save Mesocycle" onPress={handleSave} />
    </BottomSheet>
  );
}
