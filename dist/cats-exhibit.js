const exhibit = document.getElementById('cats');
if (exhibit) {
  const clips = [...exhibit.querySelectorAll('video')];
  const visibleClip = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) target.pause();
    }
  });
  const stopHidden = new MutationObserver(() => {
    for (const clip of clips) {
      if (clip.closest('[hidden]') || clip.closest('details:not([open])')) clip.pause();
    }
  });
  stopHidden.observe(exhibit, { subtree: true, attributes: true, attributeFilter: ['hidden', 'open'] });

  for (const clip of clips) {
    visibleClip.observe(clip);
    clip.addEventListener('play', () => {
      for (const other of clips) {
        if (other !== clip) other.pause();
      }
    });
    clip.addEventListener('error', () => {
      const figure = clip.closest('figure');
      clip.hidden = true;
      figure.querySelector('.cats-video-fallback').hidden = false;
      figure.querySelector('.cats-video-error').hidden = false;
    });
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) clips.forEach(clip => clip.pause());
  });
}
