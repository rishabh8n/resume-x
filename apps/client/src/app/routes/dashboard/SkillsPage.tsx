import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { userApi } from '@/api/user.api';
import { PlusIcon, PencilIcon, Trash2Icon, XIcon, CheckIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { skillSchema, type SkillInput } from 'shared';
import type { Skill } from '@/api/user.api';
import { Spinner } from '@/components/ui/spinner';
import { toast } from 'sonner';

const PROFICIENCY_LABELS = {
  Beginner: { label: 'Beginner', color: 'bg-slate-100 text-slate-700' },
  Intermediate: { label: 'Intermediate', color: 'bg-blue-100 text-blue-700' },
  Advanced: { label: 'Advanced', color: 'bg-violet-100 text-violet-700' },
  Expert: { label: 'Expert', color: 'bg-green-100 text-green-700' },
} as const;

function SkillsPage() {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [editingSkillId, setEditingSkillId] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);

  const groups = skills.reduce<Record<string, Skill[]>>((acc, skill) => {
    const key = skill.category ?? 'Other';
    (acc[key] ??= []).push(skill);
    return acc;
  }, {});

  const create = async (data: z.infer<typeof skillSchema>) => {
    try {
      console.log(data);
      setIsPending(true);
      const response = await userApi.addSkill(data);
      if (response.data.data?.skill) {
        setSkills((prev) => [...prev, response.data.data?.skill as Skill]);
      }
    } catch (error: any) {
      console.log(error.response);
      toast.error('Failed to add skill. Please try again.');
    } finally {
      setIsPending(false);
    }
  };

  const deleteSkill = async (id: string) => {
    if (!confirm('Are you sure you want to delete this skill?')) return;
    try {
      await userApi.deleteSkill(id);
      setSkills((prev) => prev.filter((s) => s._id !== id));
      toast.success('Skill deleted');
    } catch (error) {
      toast.error('Failed to delete skill. Please try again.');
    }
  };
  const fetchSkills = async () => {
    try {
      setIsLoading(true);
      const response = await userApi.getSkills();
      if (response.data.data?.skills) {
        setSkills(response.data.data?.skills as Skill[]);
      }
    } catch (error) {
      toast.error('Failed to load skills. Please refresh the page.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSkills();
  }, []);

  return (
    <div className="mx-auto max-w-3xl p-6 lg:p-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Skills</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Your master skills list — used to auto-fill resume skill sections.
          </p>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="flex items-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          <PlusIcon className="h-4 w-4" /> Add skill
        </button>
      </div>

      {/* Add form */}
      {showAdd && (
        <div className="mt-6">
          <SkillForm
            onSubmit={(d) => {
              create(d);
              setShowAdd(false);
            }}
            onCancel={() => setShowAdd(false)}
            isPending={isPending}
          />
        </div>
      )}

      {/* Skill groups */}
      <div className="mt-8 space-y-6">
        {isLoading ? (
          <div className="flex items-center gap-2 py-8 text-muted-foreground">
            <Spinner className="h-5 w-5 animate-spin" /> Loading skills…
          </div>
        ) : skills.length === 0 ? (
          //   <EmptyState
          //     title="No skills yet"
          //     desc="Add your first skill to get started. Skills are used to auto-populate resume sections."
          //     action={
          //       <button
          //         onClick={() => setShowAdd(true)}
          //         className="text-sm text-primary hover:underline underline-offset-4"
          //       >
          //         Add a skill
          //       </button>
          //     }
          //   />
          <div className="flex items-center gap-2 py-8 text-muted-foreground">
            <span className="text-sm">No skills yet. Add your first skill to get started.</span>
            <button
              onClick={() => setShowAdd(true)}
              className="text-sm text-primary hover:underline underline-offset-4"
            >
              Add a skill
            </button>
          </div>
        ) : (
          Object.entries(groups)
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([category, items]) => (
              <section key={category}>
                <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                  {category}
                </h2>
                <div className="space-y-2">
                  {items.map((skill) =>
                    editingSkillId === skill._id ? (
                      <EditSkillRow
                        key={skill._id}
                        skill={skill}
                        onDone={() => {
                          setEditingSkillId(null);
                          fetchSkills();
                        }}
                      />
                    ) : (
                      <SkillRow
                        key={skill._id}
                        skill={skill}
                        onEdit={() => setEditingSkillId(skill._id)}
                        onDelete={() => deleteSkill(skill._id)}
                      />
                    ),
                  )}
                </div>
              </section>
            ))
        )}
      </div>
    </div>
  );
}

function SkillRow({
  skill,
  onEdit,
  onDelete,
}: {
  skill: Skill;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const prof = skill.proficiency ? PROFICIENCY_LABELS[skill.proficiency] : null;
  return (
    <div className="flex items-center justify-between rounded-lg border border-border bg-card px-4 py-3">
      <div className="flex items-center gap-3">
        <span className="text-sm font-medium text-foreground">{skill.name}</span>
        {prof && (
          <span className={cn('rounded-full px-2 py-0.5 text-xs font-medium', prof.color)}>
            {prof.label}
          </span>
        )}
      </div>
      <div className="flex items-center gap-1">
        <button
          onClick={onEdit}
          className="rounded p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
          aria-label="Edit"
        >
          <PencilIcon className="h-3.5 w-3.5" />
        </button>
        <button
          onClick={onDelete}
          className="rounded p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
          aria-label="Delete"
        >
          <Trash2Icon className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

// ── Inline edit row ───────────────────────────────────────────────────────────
function EditSkillRow({ skill, onDone }: { skill: Skill; onDone: () => void }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SkillInput>({
    resolver: zodResolver(skillSchema),
    defaultValues: skill as SkillInput,
  });

  const [isPending, setIsPending] = useState(false);

  const update = async (id: string, data: SkillInput) => {
    try {
      setIsPending(true);
      const response = await userApi.updateSkill(id, data);
      if (response.data.data?.skill) {
        onDone();
      }
    } catch (error: any) {
      console.log(error.response);
      toast.error('Failed to update skill. Please try again.');
    } finally {
      setIsPending(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit((d) => {
        update(skill._id, d);
        onDone();
      })}
      className="rounded-lg border border-primary/40 bg-card px-4 py-3"
    >
      <SkillFormFields register={register} errors={errors} />
      <div className="mt-3 flex gap-2">
        <button
          type="submit"
          disabled={isPending}
          className="flex items-center gap-1 rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
        >
          {isPending ? (
            <Spinner className="h-3 w-3 animate-spin" />
          ) : (
            <CheckIcon className="h-3 w-3" />
          )}{' '}
          Save
        </button>
        <button
          type="button"
          onClick={onDone}
          className="flex items-center gap-1 rounded-md px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground"
        >
          <XIcon className="h-3 w-3" /> Cancel
        </button>
      </div>
    </form>
  );
}

// ── Skill form (add new) ──────────────────────────────────────────────────────
function SkillForm({
  onSubmit,
  onCancel,
  isPending,
}: {
  onSubmit: (d: SkillInput) => void;
  onCancel: () => void;
  isPending: boolean;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SkillInput>({ resolver: zodResolver(skillSchema) });
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="rounded-lg border border-border bg-card p-4">
      <h3 className="mb-4 text-sm font-semibold text-foreground">New skill</h3>
      <SkillFormFields register={register} errors={errors} />
      <div className="mt-4 flex gap-2">
        <button
          type="submit"
          disabled={isPending}
          className="flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
        >
          {isPending && <Spinner className="h-4 w-4 animate-spin" />} Add skill
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-md px-4 py-2 text-sm text-muted-foreground hover:text-foreground"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

function SkillFormFields({
  register,
  errors,
}: {
  register: ReturnType<typeof useForm<SkillInput>>['register'];
  errors: Record<string, { message?: string } | undefined>;
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <div>
        <label className="block text-xs font-medium text-foreground">Skill name *</label>
        <input
          {...register('name')}
          placeholder="e.g. TypeScript"
          className={cn(
            'mt-1 w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring transition-colors',
            errors['name'] ? 'border-destructive' : 'border-input',
          )}
        />
        {errors['name'] && (
          <p className="mt-0.5 text-xs text-destructive">{errors['name']?.message}</p>
        )}
      </div>
      <div>
        <label className="block text-xs font-medium text-foreground">Proficiency</label>
        <select
          {...register('proficiency')}
          className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        >
          <option value="">— none —</option>
          {Object.entries(PROFICIENCY_LABELS).map(([v, { label }]) => (
            <option key={v} value={v}>
              {label}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-xs font-medium text-foreground">Category</label>
        <input
          {...register('category')}
          placeholder="e.g. Languages"
          className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>
    </div>
  );
}
export default SkillsPage;
