import { readTextParam } from './urlState'

/** Reveal work once its section approaches the viewport. The test DOM has no
 * IntersectionObserver and isolated components have no enclosing section. */
export function whenSectionNear(
  id: string,
  reveal: () => void,
  queryParam?: string,
): () => void {
  const section = document.getElementById(id)
  if (
    !section ||
    typeof IntersectionObserver === 'undefined' ||
    window.location.hash === `#${id}` ||
    (queryParam && readTextParam(queryParam) !== null)
  ) {
    reveal()
    return () => {}
  }
  const observer = new IntersectionObserver((entries) => {
    if (entries.some((entry) => entry.isIntersecting)) {
      observer.disconnect()
      reveal()
    }
  }, { rootMargin: '600px 0px' })
  observer.observe(section)
  return () => observer.disconnect()
}
