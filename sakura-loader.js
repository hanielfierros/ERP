/* Carga datos Sakura Nikkei Sushi */
const SakuraData = {
  data: null,

  async load() {
    try {
      const res = await fetch('sakura-data.json');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      this.data = await res.json();
    } catch (e) {
      console.warn('sakura-data.json no disponible, usando datos mock:', e.message);
      this.data = null;
    }
    return this.data;
  }
};

window.SakuraData = SakuraData;