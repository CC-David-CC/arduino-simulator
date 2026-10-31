/* ATmega328P UART echo, 16 MHz clock, 9600 baud, 8 data bits, no parity. */
#include <avr/io.h>
static void put(unsigned char c) {
    while (!(UCSR0A & _BV(UDRE0))) {}
    UDR0 = c;
}
int main(void) {
    UBRR0H = 0;
    UBRR0L = 103;
    UCSR0B = _BV(RXEN0) | _BV(TXEN0);
    UCSR0C = _BV(UCSZ01) | _BV(UCSZ00);
    const char *message = "Echo ready\r\n";
    while (*message) put((unsigned char)*message++);
    for (;;) {
        while (!(UCSR0A & _BV(RXC0))) {}
        unsigned char c = UDR0;
        put(c);
    }
}
