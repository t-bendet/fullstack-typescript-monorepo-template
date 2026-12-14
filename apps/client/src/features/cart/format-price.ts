const dollars = new Intl.NumberFormat("en-US");

export default function currencyFormatter(price: number) {
  return `$ ${dollars.format(price)}`;
}
