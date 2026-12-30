/**
 * Scrolls to a section of the current page instead of following the link.
 *
 * @param event The click on the link.
 * @param sectionId The ID of the section.
 */
export function scrollToSection(event: Event, sectionId: string) {
  event.preventDefault();
  document.getElementById(sectionId)?.scrollIntoView({ block: 'start' });
}
