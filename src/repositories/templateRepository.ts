import { getDb } from '../db/client';
import type { TemplateExercise, TemplateExerciseInput, TemplateWithExercises, WorkoutTemplate } from '../db/types';

export async function listTemplates(): Promise<WorkoutTemplate[]> {
  const db = await getDb();
  return db.getAllAsync<WorkoutTemplate>('SELECT * FROM workout_templates ORDER BY created_at DESC');
}

export async function getTemplateWithExercises(templateId: number): Promise<TemplateWithExercises | null> {
  const db = await getDb();
  const template = await db.getFirstAsync<WorkoutTemplate>('SELECT * FROM workout_templates WHERE id = ?', [
    templateId,
  ]);
  if (!template) {
    return null;
  }

  const exercises = await db.getAllAsync<TemplateExercise>(
    'SELECT * FROM template_exercises WHERE template_id = ? ORDER BY position',
    [templateId]
  );
  return { template, exercises };
}

export async function createTemplate(name: string, exercises: TemplateExerciseInput[]): Promise<WorkoutTemplate> {
  const db = await getDb();
  const now = new Date().toISOString();

  const result = await db.runAsync('INSERT INTO workout_templates (name, created_at) VALUES (?, ?)', [name, now]);
  await insertTemplateExercises(db, result.lastInsertRowId, exercises);

  return { id: result.lastInsertRowId, name, created_at: now };
}

// Full-replace semantics for the exercise list, matching last_session_sets'
// DELETE-then-INSERT pattern elsewhere — simpler and less error-prone than
// diffing target_sets/rest_seconds/position changes row by row.
export async function updateTemplate(
  templateId: number,
  name: string,
  exercises: TemplateExerciseInput[]
): Promise<void> {
  const db = await getDb();

  await db.runAsync('UPDATE workout_templates SET name = ? WHERE id = ?', [name, templateId]);
  await db.runAsync('DELETE FROM template_exercises WHERE template_id = ?', [templateId]);
  await insertTemplateExercises(db, templateId, exercises);
}

export async function deleteTemplate(templateId: number): Promise<void> {
  const db = await getDb();
  // template_exercises rows cascade via ON DELETE CASCADE (Plan.md §2).
  await db.runAsync('DELETE FROM workout_templates WHERE id = ?', [templateId]);
}

async function insertTemplateExercises(
  db: Awaited<ReturnType<typeof getDb>>,
  templateId: number,
  exercises: TemplateExerciseInput[]
): Promise<void> {
  for (const exercise of exercises) {
    await db.runAsync(
      'INSERT INTO template_exercises (template_id, exercise_name, target_sets, rest_seconds, position) VALUES (?, ?, ?, ?, ?)',
      [templateId, exercise.exercise_name, exercise.target_sets, exercise.rest_seconds, exercise.position]
    );
  }
}
