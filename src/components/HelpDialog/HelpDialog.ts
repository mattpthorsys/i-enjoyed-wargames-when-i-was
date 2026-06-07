import {
  defineComponent,
  nextTick,
  onBeforeUnmount,
  ref,
  watch,
} from "vue";

type HelpTab = "gameplay" | "moves" | "doctrines" | "glossary";

const tabs: HelpTab[] = [
  "gameplay",
  "moves",
  "doctrines",
  "glossary",
];

export default defineComponent({
  name: "HelpDialog",
  props: {
    open: { type: Boolean, required: true },
  },
  emits: {
    close: () => true,
  },
  setup(props, { emit }) {
    const activeTab = ref<HelpTab>("gameplay");
    const dialogRef = ref<HTMLElement | null>(null);
    let previousFocus: HTMLElement | null = null;

    function close(): void {
      emit("close");
    }

    function selectTab(tab: HelpTab, focus = false): void {
      activeTab.value = tab;
      if (focus) {
        void nextTick(() =>
          dialogRef.value
            ?.querySelector<HTMLElement>(`#help-tab-${tab}`)
            ?.focus(),
        );
      }
    }

    function handleTabKeydown(event: KeyboardEvent): void {
      const currentIndex = tabs.indexOf(activeTab.value);
      let nextIndex = currentIndex;
      if (event.key === "ArrowRight") nextIndex = currentIndex + 1;
      else if (event.key === "ArrowLeft") nextIndex = currentIndex - 1;
      else if (event.key === "Home") nextIndex = 0;
      else if (event.key === "End") nextIndex = tabs.length - 1;
      else return;
      event.preventDefault();
      const tab = tabs[(nextIndex + tabs.length) % tabs.length];
      if (tab) selectTab(tab, true);
    }

    function handleDialogKeydown(event: KeyboardEvent): void {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
        return;
      }
      if (event.key !== "Tab" || !dialogRef.value) return;
      const focusable = Array.from(
        dialogRef.value.querySelectorAll<HTMLElement>(
          'button:not(:disabled), [href], [tabindex]:not([tabindex="-1"])',
        ),
      );
      const first = focusable[0];
      const last = focusable.at(-1);
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    watch(
      () => props.open,
      async (open) => {
        if (open) {
          previousFocus =
            document.activeElement instanceof HTMLElement
              ? document.activeElement
              : null;
          activeTab.value = "gameplay";
          await nextTick();
          dialogRef.value
            ?.querySelector<HTMLElement>("#help-tab-gameplay")
            ?.focus();
        } else {
          previousFocus?.focus();
          previousFocus = null;
        }
      },
      { immediate: true },
    );

    onBeforeUnmount(() => previousFocus?.focus());

    return {
      activeTab,
      dialogRef,
      close,
      selectTab,
      handleTabKeydown,
      handleDialogKeydown,
    };
  },
});
