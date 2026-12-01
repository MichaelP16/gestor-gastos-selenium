// Acciones reutilizables sobre la interfaz (patrón Page Object simplificado).
const { By, until } = require('selenium-webdriver');

class UI {
  constructor(driver, base, slowMs) {
    this.driver = driver;
    this.base = base;
    this.slowMs = slowMs;
  }

  // Pausa corta para que el video se pueda seguir con claridad
  async pause() {
    if (this.slowMs > 0) await this.driver.sleep(this.slowMs);
  }

  async find(css) {
    return this.driver.findElement(By.css(css));
  }

  async attr(css, name) {
    return (await this.find(css)).getAttribute(name);
  }

  async displayed(css) {
    return (await this.find(css)).isDisplayed();
  }

  async open(urlPath) {
    await this.driver.get(this.base + urlPath);
  }

  async type(css, value) {
    const el = await this.find(css);
    await el.clear();
    if (value !== '') await el.sendKeys(String(value));
    await this.pause();
  }

  async click(css) {
    await (await this.find(css)).click();
    await this.pause();
  }

  async text(css) {
    return (await this.find(css)).getText();
  }

  async value(css) {
    return this.attr(css, 'value');
  }

  // Espera hasta que el texto del elemento cumpla la condición
  async waitText(css, predicate, message) {
    await this.driver.wait(async () => predicate(await this.text(css)), 5000, message || `Texto esperado en ${css}`);
  }

  async waitUntil(fn, message) {
    await this.driver.wait(fn, 5000, message);
  }

  async isValid(css) {
    return this.driver.executeScript('return arguments[0].validity.valid;', await this.find(css));
  }

  // ---- Sesión ----
  async login(username, password) {
    await this.type('#username', username);
    await this.type('#password', password);
    await this.click('#login-btn');
  }

  // Empieza cada escenario con una sesión nueva y limpia
  async freshLogin(username = 'admin', password = 'Admin123*') {
    await this.open('/login.html');
    await this.driver.manage().deleteAllCookies();
    await this.open('/login.html');
    await this.login(username, password);
    await this.driver.wait(until.urlIs(`${this.base}/`), 5000, 'No se llegó a la página principal');
    await this.driver.wait(until.elementLocated(By.css('#logout-btn')), 5000);
  }

  // ---- Presupuesto ----
  async setBudget(amount) {
    await this.type('#budget', amount);
    await this.click('#budget-form button[type="submit"]');
  }

  // ---- Gastos ----
  async addExpense({ description, amount, category }) {
    await this.type('#description', description);
    await this.type('#amount', amount);
    await this.click(`#category option[value="${category}"]`);
    await this.click('#submit-btn');
  }

  rowXPath(description) {
    return `//tbody[@id="list"]/tr[td[normalize-space()="${description}"]]`;
  }

  async rows(description) {
    return this.driver.findElements(By.xpath(this.rowXPath(description)));
  }

  async waitRow(description) {
    await this.driver.wait(until.elementLocated(By.xpath(this.rowXPath(description))), 5000, `No apareció el gasto "${description}"`);
  }

  async waitNoRow(description) {
    await this.driver.wait(async () => (await this.rows(description)).length === 0, 5000, `El gasto "${description}" sigue en la lista`);
  }

  async rowText(description) {
    for (let attempt = 0; attempt < 5; attempt++) {
      try {
        const row = await this.driver.findElement(By.xpath(this.rowXPath(description)));
        return await row.getText();
      } catch (error) {
        if (!String(error.message || '').includes('stale element')) throw error;
        await this.driver.sleep(50);
      }
    }
    throw new Error(`La fila "${description}" dejó de estar disponible mientras se refrescaba`);
  }

  async rowAction(description, action) {
    const button = await this.driver.findElement(By.xpath(`${this.rowXPath(description)}//button[@data-action="${action}"]`));
    await button.click();
    await this.pause();
  }

  async answerConfirm(accept) {
    await this.driver.wait(until.alertIsPresent(), 3000, 'No apareció el diálogo de confirmación');
    const alert = await this.driver.switchTo().alert();
    if (accept) await alert.accept(); else await alert.dismiss();
    await this.pause();
  }
}

module.exports = { UI };
