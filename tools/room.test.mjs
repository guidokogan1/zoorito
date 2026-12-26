import assert from "node:assert/strict";
import test from "node:test";
import { reserveRoom, roomFor, shortMoney } from "../look-test/ui/kit/room.js";

const figure = () => ({ dataset: {} });

test("the room only depends on how many digits there are", () => {
  assert.equal(roomFor("$1.171"), roomFor("$9.888"));
});

test("the room grows with a longer number and never shrinks back", () => {
  const money = figure();
  reserveRoom(money, "980");
  reserveRoom(money, "1.020");
  reserveRoom(money, "7");
  assert.equal(money.dataset.room, "0.000");
});

test("a short number can reserve room for the ones to come", () => {
  const beauty = figure();
  reserveRoom(beauty, "4", 2);
  assert.equal(beauty.dataset.room, "00");
});

test("big money is written short and never rounded up past what there is", () => {
  assert.equal(shortMoney(10000), "10,0k");
  assert.equal(shortMoney(86498), "86,4k");
  assert.equal(shortMoney(99999), "99,9k");
  assert.equal(shortMoney(123456), "123k");
});
