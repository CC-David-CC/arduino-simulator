/* ATmega328P / Arduino Uno: toggle the onboard LED on PB5 (digital 13). */
#define F_CPU 16000000UL
#include <avr/io.h>
#include <util/delay.h>
int main(void) {
    DDRB |= _BV(DDB5);
    for (;;) {
        PORTB |= _BV(PORTB5);
        _delay_ms(500);
        PORTB &= (uint8_t)~_BV(PORTB5);
        _delay_ms(500);
    }
}
