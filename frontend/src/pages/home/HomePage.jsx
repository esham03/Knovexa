import studentReadingTabletDark from '../../assets/student-reading-tablet.jpg'
import studentReadingTabletLight from '../../assets/student-reading-tablet-light.jpg'
import { AboutKnowSphereSection } from '../../components/home/AboutKnowSphereSection'
import { EducationBackdropWrapper } from '../../components/home/EducationBackdropWrapper'
import { HeroKnowledgeUniverse } from '../../components/home/universe/HeroKnowledgeUniverse'
import { WhatsIncludedSection } from '../../components/home/WhatsIncludedSection'

export default function HomePage() {
  return (
    <div className="w-full">
      <HeroKnowledgeUniverse
        darkImageSrc={studentReadingTabletDark}
        lightImageSrc={studentReadingTabletLight}
      />
      <EducationBackdropWrapper>
        <WhatsIncludedSection />
        <AboutKnowSphereSection />
      </EducationBackdropWrapper>
    </div>
  )
}
