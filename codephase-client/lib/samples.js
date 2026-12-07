export const defaultCodes = {
  c: `#include <stdio.h>

int main() {
    int a = 10;
    int b = 20;

    printf("Sum = %d", a + b);

    return 0;
}`,
  cpp: `#include <iostream>
using namespace std;

int main() {
    int a = 10;
    int b = 20;

    cout << "Sum = " << a + b << endl;

    return 0;
}`,
  java: `public class Main {
    public static void main(String[] args) {
        int a = 10;
        int b = 20;

        System.out.println("Sum = " + (a + b));
    }
}`,
};