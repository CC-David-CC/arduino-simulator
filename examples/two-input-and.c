/* Uno ATmega328P: D13 lights when both driven inputs D2 and D3 are high.
 * Simulated logic levels are not a substitute for physical wiring or protection. */
#include <avr/io.h>
int main(void) {
    DDRD &= (uint8_t)~(_BV(DDD2) | _BV(DDD3));
    DDRB |= _BV(DDB5);
    for (;;) {
        if ((PIND & (_BV(PIND2) | _BV(PIND3))) == (_BV(PIND2) | _BV(PIND3)))
            PORTB |= _BV(PORTB5);
        else
            PORTB &= (uint8_t)~_BV(PORTB5);
    }
}
