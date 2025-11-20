declare module 'react-native-animatable' {
  import { ViewProps, TextProps, ImageProps } from 'react-native';

  type Animation =
    | 'bounce'
    | 'flash'
    | 'jello'
    | 'pulse'
    | 'rotate'
    | 'rubberBand'
    | 'shake'
    | 'swing'
    | 'tada'
    | 'wobble'
    | 'bounceIn'
    | 'bounceInDown'
    | 'bounceInUp'
    | 'bounceInLeft'
    | 'bounceInRight'
    | 'bounceOut'
    | 'bounceOutDown'
    | 'bounceOutUp'
    | 'bounceOutLeft'
    | 'bounceOutRight'
    | 'fadeIn'
    | 'fadeInDown'
    | 'fadeInDownBig'
    | 'fadeInUp'
    | 'fadeInUpBig'
    | 'fadeInLeft'
    | 'fadeInLeftBig'
    | 'fadeInRight'
    | 'fadeInRightBig'
    | 'fadeOut'
    | 'fadeOutDown'
    | 'fadeOutDownBig'
    | 'fadeOutUp'
    | 'fadeOutUpBig'
    | 'fadeOutLeft'
    | 'fadeOutLeftBig'
    | 'fadeOutRight'
    | 'fadeOutRightBig'
    | 'flipInX'
    | 'flipInY'
    | 'flipOutX'
    | 'flipOutY'
    | 'lightSpeedIn'
    | 'lightSpeedOut'
    | 'slideInDown'
    | 'slideInUp'
    | 'slideInLeft'
    | 'slideInRight'
    | 'slideOutDown'
    | 'slideOutUp'
    | 'slideOutLeft'
    | 'slideOutRight'
    | 'zoomIn'
    | 'zoomInDown'
    | 'zoomInUp'
    | 'zoomInLeft'
    | 'zoomInRight'
    | 'zoomOut'
    | 'zoomOutDown'
    | 'zoomOutUp'
    | 'zoomOutLeft'
    | 'zoomOutRight';

  type Direction = 'up' | 'down' | 'left' | 'right';

  interface AnimatableProps<T = any> extends ViewProps, TextProps, ImageProps {
    animation?: Animation | string | object;
    duration?: number;
    delay?: number;
    direction?: Direction | 'normal' | 'reverse' | 'alternate' | 'alternate-reverse';
    easing?: string;
    iterationCount?: number | 'infinite';
    iterationDelay?: number;
    transition?: string | string[];
    onAnimationBegin?: () => void;
    onAnimationEnd?: () => void;
    onTransitionBegin?: (property: string) => void;
    onTransitionEnd?: (property: string) => void;
    useNativeDriver?: boolean;
    isInteraction?: boolean;
    ref?: React.Ref<T>;
  }

  interface AnimatableComponent<T> extends React.ComponentClass<AnimatableProps<T>> {
    animate(animation?: Animation | object, duration?: number): void;
    bounce(duration?: number): void;
    flash(duration?: number): void;
    jello(duration?: number): void;
    pulse(duration?: number): void;
    rotate(duration?: number): void;
    rubberBand(duration?: number): void;
    shake(duration?: number): void;
    swing(duration?: number): void;
    tada(duration?: number): void;
    wobble(duration?: number): void;
    stopAnimation(): void;
  }

  interface AnimatableInterface {
    View: AnimatableComponent<any>;
    Text: AnimatableComponent<any>;
    Image: AnimatableComponent<any>;
    createAnimatableComponent(component: React.ComponentType<any>): AnimatableComponent<any>;
  }

  const Animatable: AnimatableInterface;
  
  // Export the View component directly
  export const View: AnimatableComponent<any>;
  export const Text: AnimatableComponent<any>;
  export const Image: AnimatableComponent<any>;
  
  export default Animatable;
}
