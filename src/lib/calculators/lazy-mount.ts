type Mount = (host: HTMLElement) => () => void;

/**
 * Wraps a generated calculator so its code loads only in the browser, when the
 * page mounts it. Leaving the page before the code arrives cancels the mount.
 */
export function lazyMount(load: () => Promise<{ default: Mount }>): Mount {
  return (host) => {
    let dispose: () => void = () => {};
    let cancelled = false;
    void load().then((module) => {
      if (!cancelled) dispose = module.default(host);
    });
    return () => {
      cancelled = true;
      dispose();
    };
  };
}
