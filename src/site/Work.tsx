import Icon from './Icon';
import { projects, type Project } from './projects';

export const Links = ({ project }: { project: Project }) => project.links.length === 0 ? null : <span className="work-links">
  {project.links.map(link => <a key={link.href} href={link.href} target="_blank" rel="noreferrer" aria-label={`${project.name}, ${link.label}`}>{link.label} <Icon name="arrow" /></a>)}
</span>;

/** Everything in the sky, for people who would rather read. */
export default function Work() {
  return <ul className="work-index">
    {projects.map(project => <li key={project.id}>
      <img src={`/work/${project.id}${project.icon ? '-icon' : ''}.webp`} alt="" loading="lazy" width={72} height={72} />
      <h3>{project.name}</h3><p>{project.what}</p><Links project={project} />
    </li>)}
  </ul>;
}
