import { useEffect, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  PlusIcon,
  PencilIcon,
  Trash2Icon,
  ExternalLinkIcon,
  SearchIcon,
  XIcon,
} from 'lucide-react';

import { cn } from '@/lib/utils';
import { projectSchema, type ProjectInput } from 'shared';
import { projectApi, type Project } from '@/api/project.api';
import { Spinner } from '@/components/ui/spinner';

function ProjectPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isPending, setIsPending] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);

  const fetchProjects = async () => {
    try {
      setIsLoading(true);
      const response = await projectApi.getProjects();
      if (response.data.data?.projects) {
        setProjects(response.data.data.projects);
      }
    } catch (error) {
      console.error('Error fetching projects:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const create = async (data: ProjectInput) => {
    try {
      setIsPending(true);
      const response = await projectApi.addProject(data);
      if (response.data.data?.project) {
        setProjects((prev) => [...prev, response.data.data?.project as Project]);
      }
    } catch (error) {
      console.error('Error creating project:', error);
    } finally {
      setIsPending(false);
    }
  };
  const remove = async (id: string) => {
    try {
      await projectApi.deleteProject(id);
      setProjects((prev) => prev.filter((p) => p._id !== id));
    } catch (error) {
      console.error('Error deleting project:', error);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  return (
    <div className="mx-auto max-w-4xl p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Project Library</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Save your projects once, include them in any resume.
          </p>
        </div>
        <button
          onClick={() => {
            setShowAdd(true);
            setEditing(null);
          }}
          className="flex items-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          <PlusIcon className="h-4 w-4" /> Add project
        </button>
      </div>

      {/* Search */}
      <div className="relative mt-6">
        <SearchIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            // setPage(1);
          }}
          placeholder="Search by name, description, or technology…"
          className="w-full rounded-md border border-input bg-background py-2.5 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring transition-colors"
        />
        {searchTerm && (
          <button
            onClick={() => setSearchTerm('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            <XIcon className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Project form (add/edit) */}
      {(showAdd || editing) && (
        <div className="mt-6">
          <ProjectForm
            initial={editing ?? undefined}
            onClose={() => {
              setShowAdd(false);
              setEditing(null);
            }}
            creating={isPending}
            onCreate={create}
            onUpdateProject={(updatedProject) => {
              setProjects((prev) =>
                prev.map((p) => (p._id === updatedProject._id ? updatedProject : p)),
              );
            }}
          />
        </div>
      )}

      {/* List */}
      <div className="mt-6 space-y-4">
        {isLoading ? (
          <div className="flex items-center gap-2 py-8 text-muted-foreground">
            <Spinner className="h-5 w-5 animate-spin" /> Loading projects…
          </div>
        ) : projects.length === 0 ? (
          //   <EmptyState
          //     title={search ? "No projects match your search" : "No projects yet"}
          //     desc={search ? "Try a different search term." : "Add your first project to your library."}
          //     action={!search ? <button onClick={() => setShowAdd(true)} className="text-sm text-primary hover:underline underline-offset-4">Add a project</button> : null}
          //   />
          <div className="flex flex-col items-center gap-2 py-8 text-muted-foreground">
            <p className="text-sm">
              {searchTerm ? 'No projects match your search.' : 'No projects yet.'}
            </p>
            {!searchTerm && (
              <button
                onClick={() => setShowAdd(true)}
                className="text-sm text-primary hover:underline underline-offset-4"
              >
                Add a project
              </button>
            )}
          </div>
        ) : (
          projects.map((project) => (
            <ProjectCard
              key={project._id}
              project={project}
              onEdit={() => {
                setEditing(project);
                setShowAdd(false);
              }}
              onDelete={() => remove(project._id)}
            />
          ))
        )}
      </div>
    </div>
  );
}

// ── Project card ──────────────────────────────────────────────────────────────
function ProjectCard({
  project,
  onEdit,
  onDelete,
}: {
  project: Project;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="rounded-lg border border-border bg-card p-5 transition-shadow hover:shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-foreground">{project.name}</h3>
            {project.link && (
              <a
                href={project.link}
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-primary transition-colors"
                aria-label="Open link"
              >
                <ExternalLinkIcon className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
          {project.description && (
            <p className="mt-1.5 text-sm text-muted-foreground line-clamp-2">
              {project.description}
            </p>
          )}
          {project.technologies.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {project.technologies.map((tech) => (
                <span
                  key={tech}
                  className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground"
                >
                  {tech}
                </span>
              ))}
            </div>
          )}
          {(project.startDate || project.endDate) && (
            <p className="mt-2 text-xs text-muted-foreground">
              {project.startDate ?? '?'} → {project.endDate ?? 'Present'}
            </p>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <button
            onClick={onEdit}
            className="rounded p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
          >
            <PencilIcon className="h-4 w-4" />
          </button>
          <button
            onClick={onDelete}
            className="rounded p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
          >
            <Trash2Icon className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Project form ──────────────────────────────────────────────────────────────
function ProjectForm({
  initial,
  onClose,
  onCreate,
  creating,
  onUpdateProject,
}: {
  initial?: Project;
  onClose: () => void;
  onCreate: (d: ProjectInput) => void;
  creating: boolean;
  onUpdateProject: (updatedProject: Project) => void;
}) {
  const [updating, setUpdating] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<ProjectInput>({
    resolver: zodResolver(projectSchema),
    defaultValues: initial
      ? {
          name: initial.name,
          description: initial.description ?? '',
          link: initial.link ?? '',
          technologies: initial.technologies,
          startDate: initial.startDate ?? '',
          endDate: initial.endDate ?? '',
        }
      : { technologies: [] },
  });

  const update = async ({ id, data }: { id: string; data: ProjectInput }) => {
    try {
      setUpdating(true);
      const response = await projectApi.updateProject(id, data);
      if (response.data.data?.project) {
        // Update the project in the list
        onUpdateProject(response.data.data.project);
      }
    } catch (error) {
      console.error('Error updating project:', error);
    } finally {
      setUpdating(false);
    }
  };

  const onSubmit = (data: ProjectInput) => {
    if (initial) {
      update({ id: initial._id, data });
    } else {
      onCreate(data);
    }
    onClose();
  };

  return (
    <div className="rounded-lg border border-border bg-card p-5">
      <h3 className="mb-5 text-base font-semibold text-foreground">
        {initial ? 'Edit project' : 'New project'}
      </h3>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-foreground">Project name *</label>
            <input
              {...register('name')}
              placeholder="My Awesome Project"
              className={cn(
                'mt-1.5 w-full rounded-md border bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring transition-colors',
                errors.name ? 'border-destructive' : 'border-input',
              )}
            />
            {errors.name && <p className="mt-1 text-xs text-destructive">{errors.name.message}</p>}
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-foreground">Description</label>
            <textarea
              {...register('description')}
              rows={3}
              placeholder="What does this project do? What was your role?"
              className="mt-1.5 w-full resize-none rounded-md border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring transition-colors"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-foreground">Project URL</label>
            <input
              {...register('link')}
              type="url"
              placeholder="https://github.com/you/project"
              className="mt-1.5 w-full rounded-md border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring transition-colors"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground">Start date</label>
            <input
              {...register('startDate')}
              placeholder="2023-01"
              className="mt-1.5 w-full rounded-md border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring transition-colors"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground">End date</label>
            <input
              {...register('endDate')}
              placeholder="2024-06 (leave blank = Present)"
              className="mt-1.5 w-full rounded-md border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring transition-colors"
              required={false}
            />
          </div>
          {/* Technologies — tag input via Controller */}
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-foreground">Technologies</label>
            <Controller
              name="technologies"
              control={control}
              render={({ field }) => (
                <TechTagInput value={field.value || []} onChange={field.onChange} />
              )}
            />
          </div>
        </div>

        <div className="flex gap-3 border-t border-border pt-4">
          <button
            type="submit"
            disabled={creating || updating}
            className="flex items-center gap-2 rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50"
          >
            {(creating || updating) && <Spinner className="h-4 w-4 animate-spin" />}
            {initial ? 'Save changes' : 'Add project'}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md px-4 py-2.5 text-sm text-muted-foreground hover:text-foreground"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

// ── Technology tag input ──────────────────────────────────────────────────────
function TechTagInput({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const [input, setInput] = useState('');

  const add = () => {
    const trimmed = input.trim();
    if (trimmed && !value.includes(trimmed)) {
      onChange([...value, trimmed]);
    }
    setInput('');
  };

  return (
    <div className="mt-1.5">
      <div className="flex flex-wrap gap-1.5 mb-2">
        {value.map((tech) => (
          <span
            key={tech}
            className="flex items-center gap-1 rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground"
          >
            {tech}
            <button
              type="button"
              onClick={() => onChange(value.filter((t) => t !== tech))}
              className="hover:text-destructive transition-colors"
              aria-label={`Remove ${tech}`}
            >
              <XIcon className="h-3 w-3" />
            </button>
          </span>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ',') {
              e.preventDefault();
              add();
            }
          }}
          placeholder="React, TypeScript… (Enter to add)"
          className="flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring transition-colors"
        />
        <button
          type="button"
          onClick={add}
          className="rounded-md border border-border px-3 py-2 text-sm hover:bg-accent transition-colors"
        >
          Add
        </button>
      </div>
    </div>
  );
}
export default ProjectPage;
