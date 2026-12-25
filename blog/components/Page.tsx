import { StepEdge } from '@/components/Marks';

// The frame every page but the home page uses: a heading on the blue field, then its content in an ink band.
export default function Page({
  above,
  title,
  lead,
  field,
  children,
}: {
  above?: React.ReactNode;
  title: string;
  lead?: React.ReactNode;
  field?: React.ReactNode; // anything else that belongs on the field, under the lead
  children: React.ReactNode;
}) {
  // A page name is set large; a headline is a sentence and needs more room.
  const size =
    title.length > 40
      ? 'max-w-[26ch] text-[clamp(2rem,4.6vw,3.625rem)] leading-[1.08] tracking-[-0.035em]'
      : 'text-[clamp(2.625rem,7vw,5rem)] leading-none tracking-[-0.045em]';
  return (
    <>
      <div className="wrap pt-10 sm:pt-16">
        {above && <div className="label mb-6 flex flex-wrap items-center gap-x-3 gap-y-2 text-ice">{above}</div>}
        <h1 className={size}>{title}</h1>
        {lead && <div className="mt-6 max-w-[54ch] text-[1.0625rem] text-ink leading-[1.55] sm:text-[1.1875rem]">{lead}</div>}
        {field}
      </div>
      <StepEdge />
      <div className="band flex-1">
        <div className="wrap band-in !pt-10 sm:!pt-14">{children}</div>
      </div>
    </>
  );
}
