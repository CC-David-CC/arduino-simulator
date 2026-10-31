/* ATmega328P / Uno: mirror digital input D2 (PD2) to LED D13 (PB5).
 * The simulator supplies a driven high or low logic level on D2.
 * A physical input needs appropriate wiring and electrical precautions. */
#include <avr/io.h>
int main(void) {
    DDRD &= (uint8_t)~_BV(DDD2);  /* D2 is an input */
    DDRB |= _BV(DDB5);            /* D13 is an output */
    for (;;) {
        if (PIND & _BV(PIND2)) PORTB |= _BV(PORTB5);
        else PORTB &= (uint8_t)~_BV(PORTB5);
    }
}
